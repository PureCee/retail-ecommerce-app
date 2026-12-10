const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
    },

    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Price must be stored as an integer in kobo",
      },
    },

    category: {
      type: String,
      required: [true, "Product category is required"],
      trim: true,
    },

    image: {
      type: String,
      required: [true, "Product image URL is required"],
      trim: true,
    },

    stockQuantity: {
      type: Number,
      required: [true, "Stock quantity is required"],
      min: [0, "Stock quantity cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Stock quantity must be a whole number",
      },
    },

    soldQuantity: {
  type: Number,
  default: 0,
  min: [0, "Sold quantity cannot be negative"],
  validate: {
    validator: Number.isInteger,
    message: "Sold quantity must be a whole number",
  },
},

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index to support product catalogue searches
productSchema.index({ name: "text", description: "text" });

productSchema.index({ category: 1 });

const Product = mongoose.model("Product", productSchema);

module.exports = Product;