const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const { getDashboardStats } = require("../controllers/adminDashboardController");

// Admin-only dashboard statistics
router.get("/", protect, authorizeRoles("admin"), getDashboardStats);

module.exports = router;