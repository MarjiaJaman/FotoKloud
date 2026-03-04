"use strict";

const { Album, AlbumShare, User, Image } = require("../models");

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Return the share row if the requesting user has at least the given permission. */
const getSharePermission = async (albumId, userId) => {
  return AlbumShare.findOne({
    where: { album_id: albumId, shared_with_user_id: userId },
  });
};

/** Check owner OR shared-edit access. Throws 404/403 JSON responses on failure. */
exports.resolveAlbumAccess = async (albumId, userId, needsEdit = false) => {
  // Try owner first
  const album = await Album.findOne({
    where:   { id: albumId, user_id: userId },
    include: [{ model: Image, as: "images" }],
  });
  if (album) return { album, role: "owner" };

  // Try share
  const share = await getSharePermission(albumId, userId);
  if (!share) return null;
  if (needsEdit && share.permission !== "edit") return { album: null, role: "forbidden" };

  const sharedAlbum = await Album.findByPk(albumId, {
    include: [{ model: Image, as: "images" }],
  });
  return { album: sharedAlbum, role: share.permission, share };
};

// ─── POST /albums/:id/share ──────────────────────────────────────────────────
exports.shareAlbum = async (req, res) => {
  try {
    const { email, permission = "view" } = req.body;
    if (!email)                           return res.status(422).json({ message: "Email is required" });
    if (!["view", "edit"].includes(permission))
      return res.status(422).json({ message: "Permission must be 'view' or 'edit'" });

    const album = await Album.findOne({ where: { id: req.params.id, user_id: req.userId } });
    if (!album) return res.status(404).json({ message: "Album not found" });

    const target = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!target)  return res.status(404).json({ message: "No user found with that email" });
    if (target.id === req.userId)
      return res.status(422).json({ message: "You cannot share an album with yourself" });

    const [share, created] = await AlbumShare.findOrCreate({
      where:    { album_id: album.id, shared_with_user_id: target.id },
      defaults: { shared_by_user_id: req.userId, permission },
    });
    if (!created) await share.update({ permission });

    return res.status(created ? 201 : 200).json({
      message: created ? "Album shared successfully" : "Permission updated",
      share: {
        user_id:    target.id,
        name:       target.name,
        email:      target.email,
        permission: share.permission,
      },
    });
  } catch (err) {
    console.error("Share album error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// ─── GET /albums/:id/shares ──────────────────────────────────────────────────
exports.listShares = async (req, res) => {
  try {
    const album = await Album.findOne({ where: { id: req.params.id, user_id: req.userId } });
    if (!album) return res.status(404).json({ message: "Album not found" });

    const shares = await AlbumShare.findAll({
      where:   { album_id: album.id },
      include: [{ model: User, as: "sharedWith", attributes: ["id", "name", "email"] }],
    });

    return res.json({
      shares: shares.map((s) => ({
        user_id:    s.sharedWith.id,
        name:       s.sharedWith.name,
        email:      s.sharedWith.email,
        permission: s.permission,
      })),
    });
  } catch (err) {
    console.error("List shares error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// ─── DELETE /albums/:id/shares/:userId ──────────────────────────────────────
exports.revokeShare = async (req, res) => {
  try {
    const album = await Album.findOne({ where: { id: req.params.id, user_id: req.userId } });
    if (!album) return res.status(404).json({ message: "Album not found" });

    const deleted = await AlbumShare.destroy({
      where: { album_id: album.id, shared_with_user_id: req.params.userId },
    });
    if (!deleted) return res.status(404).json({ message: "Share not found" });

    return res.json({ message: "Share revoked" });
  } catch (err) {
    console.error("Revoke share error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
