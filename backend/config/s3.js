"use strict";

const { S3Client } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
  endpoint:         process.env.MINIO_ENDPOINT,
  region:           process.env.MINIO_REGION || "us-east-1",
  credentials: {
    accessKeyId:     process.env.MINIO_ACCESS_KEY,
    secretAccessKey: process.env.MINIO_SECRET_KEY,
  },
  forcePathStyle: true, // required for MinIO path-style URLs
});

const bucket = process.env.MINIO_BUCKET;

module.exports = { s3, bucket };
