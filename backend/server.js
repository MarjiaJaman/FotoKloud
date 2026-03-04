"use strict";

const app = require("./app");
const { sequelize } = require("./models");
const { s3, bucket } = require("./config/s3");
const {
  HeadBucketCommand,
  CreateBucketCommand,
  PutBucketPolicyCommand,
} = require("@aws-sdk/client-s3");

const PORT = process.env.PORT || 9000;

async function ensureMinioBucket() {
  try {
    await s3.send(new HeadBucketCommand({ Bucket: bucket }));
    console.log(`MinIO bucket "${bucket}" is ready`);
  } catch (err) {
    if (err.$metadata?.httpStatusCode === 404 || err.name === "NoSuchBucket") {
      await s3.send(new CreateBucketCommand({ Bucket: bucket }));
      // Public-read policy so images are accessible without credentials
      await s3.send(
        new PutBucketPolicyCommand({
          Bucket: bucket,
          Policy: JSON.stringify({
            Version: "2012-10-17",
            Statement: [
              {
                Effect:    "Allow",
                Principal: { AWS: ["*"] },
                Action:    ["s3:GetObject"],
                Resource:  [`arn:aws:s3:::${bucket}/*`],
              },
            ],
          }),
        })
      );
      console.log(`MinIO bucket "${bucket}" created with public-read policy`);
    } else {
      console.warn("MinIO bucket check warning:", err.message);
    }
  }
}

sequelize
  .authenticate()
  .then(() => {
    console.log("Database connection established");
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log("Database schema synced");
    return ensureMinioBucket();
  })
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Startup error:", err);
    process.exit(1);
  });

