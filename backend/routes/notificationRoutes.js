const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");
const { getMyNotifications } = require("../controllers/notificationController");

router.get(
  "/",
  protect,
  authorizeRoles("customer"),
  getMyNotifications
);

module.exports = router;