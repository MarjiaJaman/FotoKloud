"use strict";

const { User, Album, Image } = require("../models");
const { ValidationError }    = require("sequelize");

exports.getProfile = async (req, res) => {
  try {
    const [user, albumCount, photoCount] = await Promise.all([
      User.findOne({
        where:      { id: req.userId },
        attributes: ["id", "name", "email", "created_at"],
      }),
      Album.count({ where: { user_id: req.userId } }),
      Image.count({ where: { user_id: req.userId } }),
    ]);

    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json({
      user,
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
      attributes: ["id", "name", "email", "created_at"],
    });

    return res.json({ user, message: "Profile updated successfully" });
  } catch (err) {
    if (err instanceof ValidationError) {
      return res.status(422).json({ message: err.errors[0]?.message || "Validation failed" });
    }
    console.error("Update profile error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
