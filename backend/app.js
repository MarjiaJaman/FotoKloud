"use strict";

require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const swaggerUi  = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const app = express();

app.use(express.json());
app.use(cors());

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.path} → ${res.statusCode} (${ms}ms)`);
  });
  next();
});

// ── Swagger UI ────────────────────────────────────────────────
app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: "FotoKloud API Docs",
    swaggerOptions: { persistAuthorization: true },
  })
);

// Expose raw OpenAPI JSON for tooling (Postman, etc.)
app.get("/api/docs.json", (_req, res) => res.json(swaggerSpec));

// ── API Routes ────────────────────────────────────────────────
app.use("/api/auth",   require("./routes/authRoutes"));
app.use("/api/user",   require("./routes/userRoutes"));
app.use("/api/albums", require("./routes/albumRoutes"));

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

module.exports = app;

