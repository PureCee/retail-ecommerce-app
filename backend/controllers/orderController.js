const Order = require("../models/Order");
const Product = require("../models/Product");
const Notification = require("../models/Notification");
const axios = require("axios");
const crypto = require("crypto");

const processPaidOrder = async (order, session) => {
  if (order.paymentStatus === "paid") {
    return;
  }

  // Reduce stock and increase sold quantity
  for (const item of order.items) {
    const product = await Product.findOneAndUpdate(
      {
        _id: item.product,
        stockQuantity: { $gte: item.quantity },
      },
      {
        $inc: {
          stockQuantity: -item.quantity,
          soldQuantity: item.quantity,
        },
      },
      {
        new: true,
        session,
      }
    );

    if (!product) {
      throw new Error(
        `Insufficient stock for product: ${item.name}`
      );
    }
  }

  order.paymentStatus = "paid";
  order.paidAt = new Date();

  await order.save({ session });
};

const createOrder = async (req, res) => {
  try {
    const { items, deliveryDetails } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your order must contain at least one item.",
      });
    }

    const requiredFields = ["fullName", "email", "phone", "address", "city"];

    if (
      !deliveryDetails ||
      requiredFields.some(
        (field) => !deliveryDetails[field]?.toString().trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all delivery details.",
      });
    }

    const orderItems = [];
    let total = 0;

    for (const item of items) {
      const productId = item.productId || item._id || item.id;
      const quantity = Number(item.quantity);

      if (!productId || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: "An item has an invalid product or quantity.",
        });
      }

      const product = await Product.findOne({
        _id: productId,
        isActive: true,
      });

      if (!product) {
        return res.status(400).json({
          success: false,
          message: "A product in your cart is unavailable.",
        });
      }

      if (product.stockQuantity < quantity) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock available for ${product.name}.`,
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image,
      });

      total += product.price * quantity;
    }

    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      deliveryDetails,
      total,
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully.",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create order.",
    });
  }
};



const initializePayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      customer: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "This order has already been paid.",
      });
    }

    const reference = `pure-retail-${order._id}-${Date.now()}`;

    const response = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        email: order.deliveryDetails.email,
        amount: order.total,
        reference,
        callback_url: `${process.env.FRONTEND_URL}/payment/verify`,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    order.paymentReference = reference;
    await order.save();

    return res.status(200).json({
      success: true,
      authorizationUrl: response.data.data.authorization_url,
      reference,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message:
        error.response?.data?.message || "Unable to initialize payment.",
    });
  }
};


const verifyPayment = async (req, res) => {
  try {
    const { reference } = req.body;

    if (!reference) {
      return res.status(400).json({ message: "Payment reference is required" });
    }

    const order = await Order.findOne({
      customer: req.user._id,
      paymentReference: reference,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        message: "Payment already verified",
        order,
      });
    }

    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const transaction = response.data.data;

    if (
      transaction.status !== "success" ||
      transaction.amount !== order.total ||
      transaction.reference !== order.paymentReference
    ) {
      return res.status(400).json({ message: "Payment could not be verified" });
    }

    const session = await Order.startSession();

try {
  await session.withTransaction(async () => {
    const updatedOrder = await Order.findById(order._id).session(session);

    await processPaidOrder(updatedOrder, session);
  });
} finally {
  await session.endSession();
}

    return res.status(200).json({
      message: "Payment verified successfully",
      order,
    });
  } catch (error) {
    console.error("Payment verification error:", error.response?.data || error.message);
    return res.status(500).json({ message: "Unable to verify payment" });
  }
};


const paystackWebhook = async (req, res) => {
  try {
    const hash = crypto
      .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
      .update(req.body)
      .digest("hex");

    const signature = req.headers["x-paystack-signature"];

    if (!signature || hash !== signature) {
      return res.status(401).send("Invalid signature");
    }

    const event = JSON.parse(req.body.toString());

    // Only process successful payments
    if (event.event !== "charge.success") {
      return res.sendStatus(200);
    }

    const transaction = event.data;

    const order = await Order.findOne({
      paymentReference: transaction.reference,
    });

    if (!order) {
      return res.sendStatus(200);
    }

    // Confirm transaction details
    if (
      transaction.status !== "success" ||
      transaction.amount !== order.total ||
      transaction.currency !== "NGN"
    ) {
      return res.sendStatus(200);
    }

    // Update inventory and payment status safely
const session = await Order.startSession();

try {
  await session.withTransaction(async () => {
    const updatedOrder = await Order.findById(order._id).session(session);

    await processPaidOrder(updatedOrder, session);
  });
} finally {
  await session.endSession();
}

return res.sendStatus(200);
  } catch (error) {
    console.error("Paystack webhook error:", error.message);
    return res.sendStatus(500);
  }
};


const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your orders.",
    });
  }
};


const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve orders.",
    });
  }
};


const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // Only update and notify if the status has changed.
    if (order.status !== status) {
      order.status = status;
      await order.save();

      const orderNumber = order._id.toString().slice(-8);

await Notification.create({
  customer: order.customer,
  order: order._id,
  message: `Your order #${orderNumber} is now ${status}.`,
});
    }

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update order status.",
    });
  }
};

module.exports = {
  createOrder,
  initializePayment,
  verifyPayment,
  paystackWebhook,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
};