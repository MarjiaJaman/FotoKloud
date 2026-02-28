"use strict";

const crypto = require("crypto");
const { UniqueConstraintError, ValidationError } = require("sequelize");
const { User } = require("../models");
const { generateToken } = require("../utils/token");

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Password is hashed automatically via the User beforeCreate hook
    const user = await User.create({ name, email, password });

    return res
      .status(201)
      .json({ message: "User registered successfully", userId: user.id });
  } catch (err) {
    if (err instanceof UniqueConstraintError) {
      return res.status(409).json({ message: "Email address already in use" });
    }
    if (err instanceof ValidationError) {
      const messages = err.errors.map((e) => e.message);
      return res
        .status(422)
        .json({ message: "Validation failed", errors: messages });
    }
    console.error("Register error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });

    // Use the same response for missing user and wrong password to prevent user enumeration
    if (!user || !(await user.validatePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user.id);

    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const token = crypto.randomBytes(32).toString("hex");
    const expiry = Date.now() + 3_600_000; // 1 hour

    // Always respond with 200 to prevent email enumeration
    await User.update(
      { reset_token: token, reset_token_expiry: expiry },
      { where: { email } },
    );

    return res.json({
      message: "If that email is registered, a reset token has been sent",
      token, // TODO: remove in production — send via email instead
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const user = await User.findOne({ where: { reset_token: token } });

    if (!user || user.reset_token_expiry < Date.now()) {
      return res
        .status(400)
        .json({ message: "Invalid or expired reset token" });
    }

    // Passing plain text — the beforeUpdate hook hashes it automatically
    await user.update({
      password: newPassword,
      reset_token: null,
      reset_token_expiry: null,
    });

    return res.json({ message: "Password reset successful" });
  } catch (err) {
    if (err instanceof ValidationError) {
      const messages = err.errors.map((e) => e.message);
      return res
        .status(422)
        .json({ message: "Validation failed", errors: messages });
    }
    console.error("Reset password error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
