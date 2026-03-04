"use strict";

const router         = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const upload         = require("../middleware/upload");
const album          = require("../controllers/albumController");

/**
 * @swagger
 * tags:
 *   name: Albums
 *   description: Photo album management
 */

/**
 * @swagger
 * /albums:
 *   get:
 *     summary: List all albums for the authenticated user (newest first, paginated)
 *     tags: [Albums]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *         description: Page number (starts at 1)
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 12, maximum: 100 }
 *         description: Albums per page
 *     responses:
 *       200:
 *         description: Paginated list of albums
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 albums:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/AlbumSummary' }
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:       { type: integer }
 *                     page:        { type: integer }
 *                     limit:       { type: integer }
 *                     total_pages: { type: integer }
 *       401:
 *         description: Unauthorized
 */
router.get("/", authMiddleware, album.listAlbums);

/**
 * @swagger
 * /albums:
 *   post:
 *     summary: Create a new album and upload images
 *     tags: [Albums]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Summer Vacation"
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Album created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 album: { $ref: '#/components/schemas/AlbumDetail' }
 *       422:
 *         description: Validation error
 */
router.post("/", authMiddleware, upload.array("images", 20), album.createAlbum);

router.get("/shared", authMiddleware, album.listSharedAlbums);

/**
 * @swagger
 * /albums/{id}:
 *   get:
 *     summary: Get an album with all its images
 *     tags: [Albums]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Album detail
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 album: { $ref: '#/components/schemas/AlbumDetail' }
 *       404:
 *         description: Album not found
 */
router.get("/:id", authMiddleware, album.getAlbum);

/**
 * @swagger
 * /albums/{id}:
 *   delete:
 *     summary: Delete an album and all its images from storage
 *     tags: [Albums]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Album deleted
 *       404:
 *         description: Album not found
 */
router.delete("/:id", authMiddleware, album.deleteAlbum);

/**
 * @swagger
 * /albums/{id}/images:
 *   post:
 *     summary: Add more images to an existing album
 *     tags: [Albums]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Images added
 *       404:
 *         description: Album not found
 */
router.post("/:id/images", authMiddleware, upload.array("images", 20), album.addImages);

/**
 * @swagger
 * /albums/{id}/images/{imageId}:
 *   delete:
 *     summary: Delete a single image from an album
 *     tags: [Albums]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *       - in: path
 *         name: imageId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Image deleted
 *       404:
 *         description: Image not found
 */
router.delete("/:id/images/:imageId", authMiddleware, album.deleteImage);

// Share sub-routes
const shareRoutes = require("./shareRoutes");
router.use("/:id/shares", shareRoutes);

module.exports = router;
