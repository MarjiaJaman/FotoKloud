"use strict";

const multer   = require("multer");
const multerS3 = require("multer-s3");
const crypto   = require("crypto");
const path     = require("path");
const { s3, bucket } = require("../config/s3");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/avif"];

const upload = multer({
  storage: multerS3({
    s3,
    bucket,
    contentType: (_req, file, cb) => cb(null, file.mimetype),
    key: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const uid = crypto.randomUUID();
      cb(null, `albums/${req.userId}/${uid}${ext}`);
    },
  }),
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return cb(new Error(`Unsupported file type: ${file.mimetype}`));
    }
    cb(null, true);
  },
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB per file
    files: 20,                  // max 20 files per request
  },
});

module.exports = upload;
