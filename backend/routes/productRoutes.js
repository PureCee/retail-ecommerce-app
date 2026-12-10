const express = require("express");

const router = express.Router();

const {
  getProducts,
  getProductById,
} = require("../controllers/productController");

// Get all products (search, filter and sort)
router.get("/", getProducts);

// Get a single product
router.get("/:id", getProductById);

module.exports = router;