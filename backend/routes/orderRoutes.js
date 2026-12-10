const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");
const {
  createOrder,
  initializePayment,
  verifyPayment,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");



router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getAllOrders
);

router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin"),
  updateOrderStatus
);

router.post(
  "/initialize-payment",
  protect,
  authorizeRoles("customer"),
  initializePayment
);

router.post(
  "/verify-payment",
  protect,
  authorizeRoles("customer"),
  verifyPayment
);

router.get("/my-orders", protect, authorizeRoles("customer"), getMyOrders);
router.post("/", protect, authorizeRoles("customer"), createOrder);

module.exports = router;