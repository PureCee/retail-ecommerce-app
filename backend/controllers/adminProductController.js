const Product = require("../models/Product");

// CREATE PRODUCT
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      image,
      stockQuantity,
    } = req.body;

    // Check required fields
    if (
      !name ||
      !description ||
      price === undefined ||
      !category ||
      !image ||
      stockQuantity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All product fields are required.",
      });
    }

    // Validate price
    if (!Number.isInteger(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a non-negative integer in kobo.",
      });
    }

    // Validate stock quantity
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock quantity must be a non-negative integer.",
      });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      image,
      stockQuantity,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create product.",
    });
  }
};


// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const {
      name,
      description,
      price,
      category,
      image,
      stockQuantity,
      isActive,
    } = req.body;

    // Validate price if supplied
    if (price !== undefined && (!Number.isInteger(price) || price < 0)) {
      return res.status(400).json({
        success: false,
        message: "Price must be a non-negative integer in kobo.",
      });
    }

    // Validate stock if supplied
    if (
      stockQuantity !== undefined &&
      (!Number.isInteger(stockQuantity) || stockQuantity < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Stock quantity must be a non-negative integer.",
      });
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (category !== undefined) product.category = category;
    if (image !== undefined) product.image = image;
    if (stockQuantity !== undefined) product.stockQuantity = stockQuantity;
    if (isActive !== undefined) product.isActive = isActive;

    const updatedProduct = await product.save();

    res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update product.",
    });
  }
};

// DELETE PRODUCT
// DEACTIVATE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    product.isActive = false;
    await product.save();

    res.status(200).json({
      success: true,
      message: "Product deactivated successfully.",
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to deactivate product.",
    });
  }
};



module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
};