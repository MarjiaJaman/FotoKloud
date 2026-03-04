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
const avatarUpload = require("../middleware/avatarUpload");

router.get("/lookup", authMiddleware, user.lookupByEmail);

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
router.post("/avatar",   authMiddleware, avatarUpload.single("avatar"), user.uploadAvatar);
router.delete("/avatar", authMiddleware, user.deleteAvatar);

router.put("/profile", authMiddleware, user.updateProfile);

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Get all registered users
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:         { type: integer }
 *                       name:       { type: string }
 *                       email:      { type: string, format: email }
 *                       created_at: { type: string, format: date-time }
 *                 total: { type: integer }
 *       401:
 *         description: Unauthorized
 */
router.get("/", authMiddleware, user.getAllUsers);

router.get("/:id", authMiddleware, user.getUserById);

module.exports = router;

