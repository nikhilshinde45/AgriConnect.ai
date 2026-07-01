const dotenv = require("dotenv");
dotenv.config();
const crypto = require("crypto");
const Razorpay = require("razorpay");
const { orderDetails } = require("../models/orderdetailsModel");

//razorpay instance
const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

//razorpay order creation
const createRazorpayOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    const order = await orderDetails.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }
    if (order.paymentStatus === "COMPLETED") {
      return res.status(400).json({
        success: false,
        message: "Payment has already been completed for this order",
      });
    }

    if (order.paymentStatus === "PROCESSING") {
      return res.status(400).json({
        success: false,
        message: "Payment is already being processed for this order",
      });
    }

    const razorpayOrderOptions = {
      amount: Math.round(order.totalPrice * 100),
      currency: "INR",
      receipt: `Agriconnect_order_${orderId}`,
      notes: {
        orderId: orderId.toString(),
        userId: order.userId.toString(),
      },
    };
    const razorpayorder =
      await razorpayInstance.orders.create(razorpayOrderOptions);
    if (!razorpayorder || !razorpayorder.id) {
      return res.status(500).json({
        success: false,
        message: "Failed to create Razorpay order",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Razorpay order created successfully",
      razorpayOrderId: razorpayorder.id,
      amount: razorpayorder.amount,
      currency: razorpayorder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create Razorpay order Error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create Razorpay Order",
      error: error.message,
    });
  }
};

const updatePaymentStatus = async ({
  orderId,
  paymentMethod,
  razorpayPaymentId,
  razorpayOrderId,
  razorpaySignature,
}) => {
  const updatedOrder = await orderDetails.findByIdAndUpdate(
    orderId,
    {
      paymentStatus: "COMPLETED",
      paymentVerified: true,
      paymentMethod: paymentMethod,
      razorpayPaymentId: razorpayPaymentId,
      razorpayOrderId: razorpayOrderId,
      razorpaySignature: razorpaySignature,
      paymentUpdatedAt: new Date(),
    },
    { new: true }, // Return the updated document
  );
  return updatedOrder;
};
const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId,
    } = req.body;
    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !orderId
    ) {
      return res.status(400).json({
        success: false,
        message:
          "All fields are required: razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId",
      });
    }

    const order = await orderDetails.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.paymentStatus === "COMPLETED" && order.paymentVerified === true) {
      return res.status(400).json({
        success: false,
        message: "Payment has been already been verified for this order",
      });
    }

    //Generate HMAC SHA256 signature
    //generates using razorpayorderid + "|" +razorpayPaymentid

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const isSignatureValid = generatedSignature === razorpay_signature;
    if (!isSignatureValid) {
      await orderDetails.findByIdAndUpdate(orderId, {
        paymentStatus: "FAILED",
        payementUpdatedAt: new Date(),
      });
      return res.status(400).json({
        success: false,
        message: "Payment verification failed. Invalid signature.",
      });
    }
    //signature valid
    const updatedOrder = await updatePaymentStatus({
      orderId,
      paymentMethod: "Razorpay",
      razorpayPaymentId: razorpay_payment_id,
      razorpayOrderId: razorpay_order_id,
      razorpaySignature: razorpay_signature,
    });

    if (!updatedOrder) {
      return res.status(500).json({
        success: false,
        message: "Payment verified but failed to update order status",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment Verified and order updated successfully",
      order: {
        _id: updatedOrder._id,
        paymentStatus: updatedOrder.paymentStatus,
        paymentVerified: updatedOrder.paymentVerified,
        paymentMethod: updatedOrder.paymentMethod,
        razorpayPaymentId: updatedOrder.razorpayPaymentId,
        razorpayOrderId: updatedOrder.razorpayOrderId,
        paymentUpdatedAt: updatedOrder.paymentUpdatedAt,
      },
    });
  } catch (error) {
    console.error("Verify payment Error: ", error);
    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
      error: error.message,
    });
  }
};

const getPaymentDetails = async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    const order = await orderDetails.findById(orderId)
      .populate("userId", "name")
      .select(
        "paymentStatus paymentMethod paymentUpdatedAt razorpayPaymentId totalPrice paymentVerified razorpayOrderId",
      );
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment details fetched successfully",
      paymentDetails: {
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        paymentUpdatedAt: order.paymentUpdatedAt,
        paymentId: order.razorpayPaymentId,
        totalPrice: order.totalPrice,
        paymentVerified: order.paymentVerified,
        razorpayOrderId: order.razorpayOrderId,
        customerName: order.userId ? order.userId.name : null,
      },
    });
  } catch (error) {
    console.error("Get Payment Details Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment details",
      error: error.message,
    });
  }
};

module.exports = {
  createRazorpayOrder,
  verifyPayment,
  getPaymentDetails,
};
