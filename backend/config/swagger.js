"use strict";

const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "FotoKloud API",
      version: "1.0.0",
      description:
        "REST API for FotoKloud — a cloud photo storage application. " +
        "Use the **Authorize** button to enter your Bearer token for protected routes.",
    },
    servers: [{ url: "/api", description: "API base path" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter the JWT token obtained from POST /auth/login",
        },
      },
      schemas: {
        AlbumSummary: {
          type: "object",
          properties: {
            id:          { type: "integer", example: 1 },
            title:       { type: "string",  example: "Summer Vacation" },
            cover_url:   { type: "string",  example: "/storage/fotokloud/albums/1/cover.jpg" },
            image_count: { type: "integer", example: 12 },
            created_at:  { type: "string",  format: "date-time" },
          },
        },
        AlbumDetail: {
          allOf: [
            { $ref: "#/components/schemas/AlbumSummary" },
            {
              type: "object",
              properties: {
                images: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id:         { type: "integer" },
                      url:        { type: "string" },
                      filename:   { type: "string" },
                      size:       { type: "integer" },
                      mime_type:  { type: "string" },
                      created_at: { type: "string", format: "date-time" },
                    },
                  },
                },
              },
            },
          ],
        },
        // ── Request bodies ──────────────────────────────────────
        RegisterRequest: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name:     { type: "string", example: "Jane Doe", minLength: 2, maxLength: 100 },
            email:    { type: "string", format: "email", example: "jane@example.com" },
            password: { type: "string", format: "password", example: "MySecret123", minLength: 8 },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email:    { type: "string", format: "email", example: "jane@example.com" },
            password: { type: "string", format: "password", example: "MySecret123" },
          },
        },
        ForgotPasswordRequest: {
          type: "object",
          required: ["email"],
          properties: {
            email: { type: "string", format: "email", example: "jane@example.com" },
          },
        },
        ResetPasswordRequest: {
          type: "object",
          required: ["token", "newPassword"],
          properties: {
            token:       { type: "string", example: "a3f8e2..." },
            newPassword: { type: "string", format: "password", example: "NewSecret456", minLength: 8 },
          },
        },
        // ── Responses ───────────────────────────────────────────
        AuthTokenResponse: {
          type: "object",
          properties: {
            token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
          },
        },
        UserProfile: {
          type: "object",
          properties: {
            user: {
              type: "object",
              properties: {
                id:         { type: "integer", example: 1 },
                name:       { type: "string",  example: "Jane Doe" },
                email:      { type: "string",  example: "jane@example.com" },
                created_at: { type: "string",  format: "date-time", example: "2026-01-15T10:00:00.000Z" },
              },
            },
          },
        },
        MessageResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Operation successful" },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Something went wrong" },
            errors:  { type: "array", items: { type: "string" } },
          },
        },
      },
    },
  },
  // Scan these files for JSDoc @swagger annotations
  apis: ["./routes/*.js"],
};

module.exports = swaggerJsdoc(options);
