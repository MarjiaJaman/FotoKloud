"use strict";

const { Album, Image } = require("../models");
const { s3, bucket }   = require("../config/s3");
const { DeleteObjectCommand } = require("@aws-sdk/client-s3");

/** Construct the proxied image URL served through the frontend */
const toUrl = (key) => `/storage/${bucket}/${key}`;

const formatAlbum = (album, withImages = false) => {
  const out = {
    id:         album.id,
    title:      album.title,
    cover_url:  album.cover_key ? toUrl(album.cover_key) : null,
    created_at: album.created_at,
  };
  if (withImages) {
    out.images = (album.images || []).map((img) => ({
      id:         img.id,
      url:        toUrl(img.key),
      filename:   img.filename,
      size:       img.size,
      mime_type:  img.mime_type,
      created_at: img.created_at,
    }));
    out.image_count = out.images.length;
  }
  return out;
};

const deleteFromS3 = (keys) =>
  Promise.allSettled(
    keys.map((k) => s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: k })))
  );

// POST /api/albums — create album + upload images
exports.createAlbum = async (req, res) => {
  const files = req.files || [];
  try {
    const { title } = req.body;
    if (!title?.trim()) {
      await deleteFromS3(files.map((f) => f.key));
      return res.status(422).json({ message: "Album title is required" });
    }

    const album = await Album.create({
      title:     title.trim(),
      user_id:   req.userId,
      cover_key: files[0]?.key ?? null,
    });

    if (files.length > 0) {
      await Image.bulkCreate(
        files.map((f) => ({
          album_id:  album.id,
          user_id:   req.userId,
          filename:  f.originalname,
          key:       f.key,
          size:      f.size,
          mime_type: f.mimetype,
        }))
      );
    }

    const result = await Album.findByPk(album.id, {
      include: [{ model: Image, as: "images" }],
    });
    return res.status(201).json({ album: formatAlbum(result, true) });
  } catch (err) {
    await deleteFromS3(files.map((f) => f.key));
    console.error("Create album error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/albums — list user's albums (paginated, newest first)
exports.listAlbums = async (req, res) => {
  try {
    const limit  = Math.min(parseInt(req.query.limit, 10) || 12, 100);
    const page   = Math.max(parseInt(req.query.page,  10) || 1,  1);
    const offset = (page - 1) * limit;

    const { count, rows } = await Album.findAndCountAll({
      where:   { user_id: req.userId },
      include: [{ model: Image, as: "images", attributes: ["id"] }],
      order:   [["created_at", "DESC"]],
      limit,
      offset,
      distinct: true,
    });

    return res.json({
      albums:      rows.map((a) => ({ ...formatAlbum(a), image_count: a.images.length })),
      pagination: {
        total:       count,
        page,
        limit,
        total_pages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    console.error("List albums error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/albums/:id — get album with all images
exports.getAlbum = async (req, res) => {
  try {
    const album = await Album.findOne({
      where:   { id: req.params.id, user_id: req.userId },
      include: [{ model: Image, as: "images", order: [["created_at", "ASC"]] }],
    });
    if (!album) return res.status(404).json({ message: "Album not found" });
    return res.json({ album: formatAlbum(album, true) });
  } catch (err) {
    console.error("Get album error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/albums/:id/images — add more images to an existing album
exports.addImages = async (req, res) => {
  const files = req.files || [];
  try {
    const album = await Album.findOne({ where: { id: req.params.id, user_id: req.userId } });
    if (!album) {
      await deleteFromS3(files.map((f) => f.key));
      return res.status(404).json({ message: "Album not found" });
    }
    if (files.length === 0) return res.status(422).json({ message: "No images provided" });

    await Image.bulkCreate(
      files.map((f) => ({
        album_id:  album.id,
        user_id:   req.userId,
        filename:  f.originalname,
        key:       f.key,
        size:      f.size,
        mime_type: f.mimetype,
      }))
    );

    if (!album.cover_key) await album.update({ cover_key: files[0].key });

    const result = await Album.findByPk(album.id, {
      include: [{ model: Image, as: "images" }],
    });
    return res.json({ album: formatAlbum(result, true) });
  } catch (err) {
    await deleteFromS3(files.map((f) => f.key));
    console.error("Add images error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// DELETE /api/albums/:id — delete album + all its S3 objects
exports.deleteAlbum = async (req, res) => {
  try {
    const album = await Album.findOne({
      where:   { id: req.params.id, user_id: req.userId },
      include: [{ model: Image, as: "images" }],
    });
    if (!album) return res.status(404).json({ message: "Album not found" });

    await deleteFromS3(album.images.map((img) => img.key));
    await album.destroy();
    return res.json({ message: "Album deleted successfully" });
  } catch (err) {
    console.error("Delete album error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// DELETE /api/albums/:id/images/:imageId — delete a single image
exports.deleteImage = async (req, res) => {
  try {
    const image = await Image.findOne({
      where: { id: req.params.imageId, album_id: req.params.id, user_id: req.userId },
    });
    if (!image) return res.status(404).json({ message: "Image not found" });

    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: image.key }));
    const imageKey = image.key;
    await image.destroy();

    // If this was the cover image, assign the next available image as cover
    const album = await Album.findByPk(req.params.id);
    if (album?.cover_key === imageKey) {
      const next = await Image.findOne({ where: { album_id: album.id } });
      await album.update({ cover_key: next?.key ?? null });
    }

    return res.json({ message: "Image deleted successfully" });
  } catch (err) {
    console.error("Delete image error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
