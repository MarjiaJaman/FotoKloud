"use strict";

const multer   = require("multer");
const multerS3 = require("multer-s3");
const crypto   = require("crypto");
const path     = require("path");
const { s3, bucket } = require("../config/s3");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const avatarUpload = multer({
  storage: multerS3({
    s3,
    bucket,
    contentType: (_req, file, cb) => cb(null, file.mimetype),
    key: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const uid = crypto.randomUUID();
      cb(null, `avatars/${req.userId}/${uid}${ext}`);
    },
  }),
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(new Error(`Unsupported file type: ${file.mimetype}`));
    }
    cb(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
});

module.exports = avatarUpload;
