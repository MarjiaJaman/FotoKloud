"use strict";

const { Album, Image, AlbumShare, User } = require("../models");
const { s3, bucket }   = require("../config/s3");
const { DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { resolveAlbumAccess } = require("./shareController");

/** Construct the proxied image URL served through the frontend */
const toUrl = (key) => `/storage/${bucket}/${key}`;

const formatAlbum = (album, withImages = false, shareInfo = null) => {
  const out = {
    id:         album.id,
    title:      album.title,
    cover_url:  album.cover_key ? toUrl(album.cover_key) : null,
    created_at: album.created_at,
    shared:     shareInfo ? true : false,
    permission: shareInfo ? shareInfo.permission : "owner",
    shared_by:  shareInfo?.sharedBy
      ? {
          id:         shareInfo.sharedBy.id,
          name:       shareInfo.sharedBy.name,
          email:      shareInfo.sharedBy.email,
          avatar_url: shareInfo.sharedBy.avatar_key ? toUrl(shareInfo.sharedBy.avatar_key) : null,
        }
      : null,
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

// GET /api/albums — list user's own albums + shared albums (paginated, newest first)
exports.listAlbums = async (req, res) => {
  try {
    const limit  = Math.min(parseInt(req.query.limit, 10) || 12, 100);
    const page   = Math.max(parseInt(req.query.page,  10) || 1,  1);
    const offset = (page - 1) * limit;

    // Fetch own albums
    const { count: ownCount, rows: ownRows } = await Album.findAndCountAll({
      where:    { user_id: req.userId },
      include:  [{ model: Image, as: "images", attributes: ["id"] }],
      order:    [["created_at", "DESC"]],
      distinct: true,
    });

    // Fetch shared albums
    const sharedShares = await AlbumShare.findAll({
      where:   { shared_with_user_id: req.userId },
      include: [
        {
          model:   Album,
          include: [{ model: Image, as: "images", attributes: ["id"] }],
        },
        { model: User, as: "sharedBy", attributes: ["id", "name", "email", "avatar_key"] },
      ],
    });

    const sharedRows = sharedShares
      .filter((s) => s.Album)
      .map((s) => ({ album: s.Album, share: s }));

    // Merge, sort by created_at DESC, then paginate
    const allOwn    = ownRows.map((a) => ({ album: a, share: null, created_at: a.created_at }));
    const allShared = sharedRows.map((s) => ({ album: s.album, share: s.share, created_at: s.album.created_at }));
    const merged    = [...allOwn, ...allShared].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const total   = ownCount + sharedRows.length;
    const sliced  = merged.slice(offset, offset + limit);

    return res.json({
      albums: sliced.map(({ album, share }) => ({
        ...formatAlbum(album, false, share),
        image_count: album.images.length,
      })),
      pagination: {
        total,
        page,
        limit,
        total_pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("List albums error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// GET /api/albums/shared — list only albums shared with the current user (paginated)
exports.listSharedAlbums = async (req, res) => {
  try {
    const limit  = Math.min(parseInt(req.query.limit, 10) || 12, 100);
    const page   = Math.max(parseInt(req.query.page,  10) || 1,  1);
    const offset = (page - 1) * limit;

    const shares = await AlbumShare.findAll({
      where:   { shared_with_user_id: req.userId },
      include: [
        {
          model:   Album,
          include: [{ model: Image, as: "images", attributes: ["id"] }],
        },
        { model: User, as: "sharedBy", attributes: ["id", "name", "email", "avatar_key"] },
      ],
      order: [["created_at", "DESC"]],
    });

    const valid = shares.filter((s) => s.Album);
    const total = valid.length;
    const sliced = valid.slice(offset, offset + limit);

    return res.json({
      albums: sliced.map((s) => ({
        ...formatAlbum(s.Album, false, s),
        image_count: s.Album.images.length,
      })),
      pagination: {
        total,
        page,
        limit,
        total_pages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    console.error("List shared albums error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};


exports.getAlbum = async (req, res) => {
  try {
    const result = await resolveAlbumAccess(req.params.id, req.userId);
    if (!result)              return res.status(404).json({ message: "Album not found" });
    if (result.role === "forbidden") return res.status(403).json({ message: "Insufficient permission" });
    const { album, role, share } = result;
    return res.json({ album: formatAlbum(album, true, share ?? null) });
  } catch (err) {
    console.error("Get album error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/albums/:id/images — add more images (owner or edit-permission)
exports.addImages = async (req, res) => {
  const files = req.files || [];
  try {
    const result = await resolveAlbumAccess(req.params.id, req.userId, true);
    if (!result || !result.album) {
      await deleteFromS3(files.map((f) => f.key));
      if (result?.role === "forbidden")
        return res.status(403).json({ message: "View-only permission — cannot add images" });
      return res.status(404).json({ message: "Album not found" });
    }
    const { album } = result;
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

    const updated = await Album.findByPk(album.id, {
      include: [{ model: Image, as: "images" }],
    });
    return res.json({ album: formatAlbum(updated, true) });
  } catch (err) {
    await deleteFromS3(files.map((f) => f.key));
    console.error("Add images error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// DELETE /api/albums/:id — delete album (owner only)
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

// DELETE /api/albums/:id/images/:imageId — delete a single image (owner or edit-permission)
exports.deleteImage = async (req, res) => {
  try {
    const result = await resolveAlbumAccess(req.params.id, req.userId, true);
    if (!result || !result.album) {
      if (result?.role === "forbidden")
        return res.status(403).json({ message: "View-only permission — cannot delete images" });
      return res.status(404).json({ message: "Album not found" });
    }

    const image = await Image.findOne({
      where: { id: req.params.imageId, album_id: req.params.id },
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
