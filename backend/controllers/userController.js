"use strict";

const { User } = require("../models");

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findOne({
      where: { id: req.userId },
      attributes: ["id", "name", "email", "created_at"],
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    return res.json({ user });
  } catch (err) {
    console.error("Get profile error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
