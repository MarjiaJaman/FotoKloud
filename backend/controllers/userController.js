"use strict";

const { User, Album, Image } = require("../models");
const { ValidationError }    = require("sequelize");
const { s3, bucket }         = require("../config/s3");
const { DeleteObjectCommand } = require("@aws-sdk/client-s3");

const toUrl = (key) => `/storage/${bucket}/${key}`;

exports.getProfile = async (req, res) => {
  try {
    const [user, albumCount, photoCount] = await Promise.all([
      User.findOne({
        where:      { id: req.userId },
        attributes: ["id", "name", "email", "created_at", "avatar_key"],
      }),
      Album.count({ where: { user_id: req.userId } }),
      Image.count({ where: { user_id: req.userId } }),
    ]);

    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json({
      user: {
        id:         user.id,
        name:       user.name,
        email:      user.email,
        created_at: user.created_at,
        avatar_url: user.avatar_key ? toUrl(user.avatar_key) : null,
      },
      stats: { albums: albumCount, photos: photoCount },
    });
  } catch (err) {
    console.error("Get profile error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      return res.status(422).json({ message: "Name is required" });
    }

    await User.update({ name: name.trim() }, { where: { id: req.userId } });

    const user = await User.findOne({
      where:      { id: req.userId },
      attributes: ["id", "name", "email", "created_at", "avatar_key"],
    });

    return res.json({
      user: {
        id:         user.id,
        name:       user.name,
        email:      user.email,
        created_at: user.created_at,
        avatar_url: user.avatar_key ? toUrl(user.avatar_key) : null,
      },
      message: "Profile updated successfully" });
  } catch (err) {
    if (err instanceof ValidationError) {
      return res.status(422).json({ message: err.errors[0]?.message || "Validation failed" });
    }
    console.error("Update profile error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// POST /api/user/avatar — upload or replace profile photo
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(422).json({ message: "No image file provided" });

    const user = await User.findByPk(req.userId, { attributes: ["id", "avatar_key"] });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Delete old avatar from MinIO if one exists
    if (user.avatar_key) {
      await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: user.avatar_key })).catch(() => {});
    }

    await user.update({ avatar_key: req.file.key });

    return res.json({
      message: "Avatar updated",
      avatar_url: toUrl(req.file.key),
    });
  } catch (err) {
    console.error("Upload avatar error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// DELETE /api/user/avatar — remove profile photo
exports.deleteAvatar = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, { attributes: ["id", "avatar_key"] });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.avatar_key) return res.status(404).json({ message: "No avatar to remove" });

    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: user.avatar_key })).catch(() => {});
    await user.update({ avatar_key: null });

    return res.json({ message: "Avatar removed" });
  } catch (err) {
    console.error("Delete avatar error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};


exports.lookupByEmail = async (req, res) => {
  try {
    const email = req.query.email?.trim().toLowerCase();
    if (!email) return res.status(422).json({ message: "email query param is required" });

    const found = await User.findOne({
      where:      { email },
      attributes: ["id", "name", "email"],
    });
    if (!found) return res.status(404).json({ message: "No user found with that email" });
    if (found.id === req.userId) return res.status(422).json({ message: "That's your own account" });

    return res.json({ user: { id: found.id, name: found.name, email: found.email } });
  } catch (err) {
    console.error("Lookup user error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};


exports.getUserById = async (req, res) => {
  try {
    const user = await User.findOne({
      where:      { id: req.params.id },
      attributes: ["id", "name", "created_at", "avatar_key"],
    });
    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json({
      user: {
        id:         user.id,
        name:       user.name,
        created_at: user.created_at,
        avatar_url: user.avatar_key ? toUrl(user.avatar_key) : null,
      },
    });
  } catch (err) {
    console.error("Get user by id error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ["id", "name", "email", "created_at"],
      order: [["created_at", "DESC"]],
    });
    return res.json({ users, total: users.length });
  } catch (err) {
    console.error("Get all users error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
