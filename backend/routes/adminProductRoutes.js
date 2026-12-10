const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/authorizeRoles");

const {
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/adminProductController");

const { getAdminProducts } = require("../controllers/productController");

// All routes below require authentication and admin privileges
router.use(protect);
router.use(authorizeRoles("admin"));

// Get all products for admin, including inactive products
router.get("/", getAdminProducts);

// Create product
router.post("/", createProduct);

// Update product
router.put("/:id", updateProduct);

// Delete product
router.delete("/:id", deleteProduct);

module.exports = router;