"use strict";

const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const user = require("../controllers/userController");

/**
 * @swagger
 * tags:
 *   name: User
 *   description: Authenticated user endpoints
 */

/**
 * @swagger
 * /user/profile:
 *   get:
 *     summary: Get the authenticated user's profile and stats
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserProfile'
 *       401:
 *         description: Missing or invalid JWT token
 *       404:
 *         description: User not found
 */
router.get("/profile", authMiddleware, user.getProfile);

/**
 * @swagger
 * /user/profile:
 *   put:
 *     summary: Update the authenticated user's display name
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, example: "Jane Doe" }
 *     responses:
 *       200:
 *         description: Profile updated
 *       422:
 *         description: Validation error
 */
router.put("/profile", authMiddleware, user.updateProfile);

module.exports = router;

