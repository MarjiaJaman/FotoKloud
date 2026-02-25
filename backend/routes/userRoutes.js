const router = require("express").Router();
const authMiddleware = require("../middleware/authMiddleware");
const user = require("../controllers/userController");

router.get("/profile", authMiddleware, user.getProfile);

module.exports = router;
