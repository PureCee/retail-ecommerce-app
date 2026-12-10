const Product = require("../models/Product");
const Order = require("../models/Order");

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProducts,
      totalOrders,
      pendingOrders,
      inventoryTotals,
      products,
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ status: "pending" }),

      Product.aggregate([
        {
          $group: {
            _id: null,
            totalAvailable: { $sum: "$stockQuantity" },
            totalSold: { $sum: "$soldQuantity" },
          },
        },
      ]),

      Product.find()
        .select("name stockQuantity soldQuantity isActive")
        .sort({ name: 1 }),
    ]);

    const totals = inventoryTotals[0] || {
      totalAvailable: 0,
      totalSold: 0,
    };

    res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        totalOrders,
        pendingOrders,
        totalAvailable: totals.totalAvailable,
        totalSold: totals.totalSold,
      },
      inventory: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard statistics",
    });
  }
};

module.exports = { getDashboardStats };