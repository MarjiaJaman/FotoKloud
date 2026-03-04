"use strict";

const router         = require("express").Router({ mergeParams: true });
const authMiddleware = require("../middleware/authMiddleware");
const share          = require("../controllers/shareController");

/**
 * @swagger
 * /albums/{id}/shares:
 *   get:
 *     summary: List users this album is shared with (owner only)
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
 *         description: List of shares
 *       404:
 *         description: Album not found
 */
router.get("/", authMiddleware, share.listShares);

/**
 * @swagger
 * /albums/{id}/shares:
 *   post:
 *     summary: Share album with another user by email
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
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               permission:
 *                 type: string
 *                 enum: [view, edit]
 *                 default: view
 *     responses:
 *       201:
 *         description: Album shared
 *       200:
 *         description: Permission updated
 *       404:
 *         description: User or album not found
 */
router.post("/", authMiddleware, share.shareAlbum);

/**
 * @swagger
 * /albums/{id}/shares/{userId}:
 *   delete:
 *     summary: Revoke a share (owner only)
 *     tags: [Albums]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Share revoked
 *       404:
 *         description: Share not found
 */
router.delete("/:userId", authMiddleware, share.revokeShare);

module.exports = router;
