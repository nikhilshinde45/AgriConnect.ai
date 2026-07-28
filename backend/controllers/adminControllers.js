const dotenv = require("dotenv");
dotenv.config();
const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");
const { Admin } = require("../models/adminModel");
const generateToken = require("../middlewares/generateToken");
const { User } = require("../models/userModel");
const { orderDetails } = require("../models/orderdetailsModel");
const { Product } = require("../models/productModel");
const { client: redisClient } = require("../configs/redisconfig");

// ==================== ADMIN AUTH CONTROLLERS ====================

const defaultAdmin = async () => {
  try {
    const exisitingAdmin = await Admin.findOne({
      email: "n17605453@gmail.com",
    });
    if (exisitingAdmin) {
      console.log("Default admin already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASS, 10);
    await Admin.create({
      email: "n17605453@gmail.com",
      password: hashedPassword,
      role: "admin",
    });
    console.log("==========DEFAULT ADMIN CREATED==========");
  } catch (error) {
    console.log("Default Admin Creation Error:", error);
  }
};

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }
    const ismatch = await bcrypt.compare(password, admin.password);
    if (!ismatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }
    const token = generateToken(admin);
    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        _id: admin._id,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Admin Login Error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to login admin",
      error: error.message,
    });
  }
};

const getAdmin = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select("-password");

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin not found",
      });
    }
    return res.status(200).json({
      success: true,
      admin,
    });
  } catch (error) {
    console.error("Fetch Admin Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch admin profile",
      error: error.message,
    });
  }
};

// ==================== VERIFICATION CONTROLLERS ====================

const getUnverifiedFarmers = async (req, res) => {
  try {
    const farmers = await User.find({
      role: "farmer",
      isVerifiedByAdmin: false,
    }).select("-password");
    if (farmers.length === 0) {
      console.log("No unverified farmers found.");
      return res.status(200).json({ farmers: [] });
    }
    return res.status(200).json({
      success: true,
      count: farmers.length,
      farmers,
    });
  } catch (error) {
    console.error("Fetch Unverified Farmers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch unverified farmers",
      error: error.message,
    });
  }
};

const getUnverifiedDelivery = async (req, res) => {
  try {
    const deliveryBoys = await User.find({
      role: "delivery boy",
      isVerifiedByAdmin: false,
    }).select("-password");
    if (deliveryBoys.length === 0) {
      console.log("No unverified delivery boys found.");
      return res.status(200).json({ delivery: [] });
    }
    return res.status(200).json({
      success: true,
      count: deliveryBoys.length,
      deliveryBoys,
    });
  } catch (error) {
    console.error("Fetch Unverified Delivery Boys Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch unverified delivery boys",
      error: error.message,
    });
  }
};

const verifyFarmer = async (req, res) => {
  try {
    const { userId } = req.params;
    const farmer = await User.findById(userId);
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found",
      });
    }
    if (farmer.role !== "farmer") {
      return res.status(400).json({
        success: false,
        message: "User is not a farmer",
      });
    }
    if (farmer.isVerifiedByAdmin) {
      return res.status(400).json({
        success: false,
        message: "Farmer is already verified",
      });
    }
    farmer.isVerifiedByAdmin = true;
    await farmer.save();

    return res.status(200).json({
      success: true,
      message: "Farmer verified successfully",
      farmer,
    });
  } catch (error) {
    console.log("Verify farmer error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to verify farmer",
      error: error.message,
    });
  }
};

const verifyDelivery = async (req, res) => {
  try {
    const { userId } = req.params;
    const deliveryBoy = await User.findById(userId);
    if (!deliveryBoy) {
      return res.status(404).json({
        success: false,
        message: "Delivery boy not found",
      });
    }
    if (deliveryBoy.role !== "delivery boy") {
      return res.status(400).json({
        success: false,
        message: "User is not a delivery boy",
      });
    }
    if (deliveryBoy.isVerifiedByAdmin) {
      return res.status(400).json({
        success: false,
        message: "Delivery boy is already verified",
      });
    }
    deliveryBoy.isVerifiedByAdmin = true;
    await deliveryBoy.save();
    return res.status(200).json({
      success: true,
      message: "Delivery boy verified successfully",
      deliveryBoy,
    });
  } catch (error) {
    console.error("Verify Delivery Boy Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to verify delivery boy",
      error: error.message,
    });
  }
};

const logoutAdmin = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Admin logged out successfully",
    });
  } catch (error) {
    console.log("Admin Logout Error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to logout admin",
      error: error.message,
    });
  }
};

// ==================== DELIVERY MANAGEMENT CONTROLLERS ====================

// Get all orders (admin can see all orders with their delivery status)
const getAllOrders = async (req, res) => {
  try {
    const orders = await orderDetails
      .find()
      .populate("userId", "name email mobileNo location")
      .populate("cartItems.productId", "name price image city")
      .populate("deliveryBoyId", "name mobileNo isAvailable")
      .sort({ createdAt: -1 });

    if (!orders || orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No orders found",
      });
    }

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get All Orders Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};

// Get orders by city
const getOrdersByCity = async (req, res) => {
  try {
    const { city } = req.body;

    if (!city) {
      return res.status(400).json({
        success: false,
        message: "City is required in the request body",
      });
    }

    // Step 1: Find all product IDs that belong to the requested city
    const products = await Product.find({ city }).select("_id");

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No products found for the given city",
      });
    }

    // Extract product IDs
    const productIds = products.map((product) => product._id);

    // Step 2: Find orders that contain at least one product from the given city
    let orders = await orderDetails
      .find({
        "cartItems.productId": { $in: productIds },
      })
      .populate("userId", "name email mobileNo location")
      .populate("cartItems.productId", "name price city image")
      .populate("deliveryBoyId", "name mobileNo isAvailable");

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No orders found for the given city",
      });
    }

    // Step 3: Filter cart items to include only products from the requested city
    orders = orders.map((order) => {
      const filteredCartItems = order.cartItems.filter((item) =>
        productIds.some((pid) => pid.equals(item.productId._id))
      );

      return {
        ...order._doc,
        cartItems: filteredCartItems,
      };
    });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get Orders By City Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders by city",
      error: error.message,
    });
  }
};

// Get all delivery boys (verified ones with their availability status)
const getAllDeliveryBoys = async (req, res) => {
  try {
    const deliveryBoys = await User.find({
      role: "delivery boy",
      isVerifiedByAdmin: true,
    }).select("-password");

    if (deliveryBoys.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No verified delivery boys found",
      });
    }

    return res.status(200).json({
      success: true,
      count: deliveryBoys.length,
      deliveryBoys,
    });
  } catch (error) {
    console.error("Get All Delivery Boys Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery boys",
      error: error.message,
    });
  }
};

// Get delivery boys by city
const getDeliveryBoysByCity = async (req, res) => {
  try {
    const { city } = req.body;

    if (!city) {
      return res.status(400).json({
        success: false,
        message: "City is required in the request body",
      });
    }

    const deliveryBoys = await User.find({
      location: city,
      role: "delivery boy",
      isVerifiedByAdmin: true,
    }).select("-password");

    if (deliveryBoys.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No delivery boys found in this city",
      });
    }

    return res.status(200).json({
      success: true,
      count: deliveryBoys.length,
      deliveryBoys,
    });
  } catch (error) {
    console.error("Get Delivery Boys By City Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery boys by city",
      error: error.message,
    });
  }
};

// Assign a FREE delivery boy to an order (auto-find free boy + Redis OTP)
const assignDeliveryBoy = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    // Step 1: Find the order
    const order = await orderDetails
      .findById(orderId)
      .populate("userId", "name email mobileNo");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if order already has a delivery boy assigned
    if (order.deliveryBoyId) {
      return res.status(400).json({
        success: false,
        message: "Delivery boy is already assigned to this order",
      });
    }

    // Step 2: Find a FREE and VERIFIED delivery boy (isAvailable: true)
    const freeBoy = await User.findOne({
      role: "delivery boy",
      isVerifiedByAdmin: true,
      isAvailable: true,
    });

    if (!freeBoy) {
      return res.status(404).json({
        success: false,
        message: "No free delivery boy available at the moment",
      });
    }

    // Step 3: Assign the delivery boy and mark him as BUSY
    order.deliveryBoyId = freeBoy._id;
    order.deliveryStatus = "OUT_FOR_DELIVERY";
    await order.save();

    // Mark delivery boy as busy (not free)
    freeBoy.isAvailable = false;
    await freeBoy.save();

    // Step 4: Generate OTP and store in Redis (30 min TTL)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const redisKey = `delivery_otp:${orderId}`;

    try {
      await redisClient.setEx(redisKey, 1800, otp); // 1800 seconds = 30 minutes
      console.log(`OTP stored in Redis for order ${orderId}`);
    } catch (redisError) {
      console.error("Redis OTP storage failed:", redisError);

    }

    // Step 5: Send OTP to customer via email
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.MY_GMAIL,
        pass: process.env.MY_PASS,
      },
    });

    try {
      await transporter.sendMail({
        from: process.env.MY_GMAIL,
        to: order.userId.email,
        subject: "AgriConnect - Your Delivery OTP",
        text: `Your delivery verification OTP is: ${otp}. Please share this with the delivery boy to confirm your delivery. This OTP is valid for 30 minutes.`,
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      // Order is still assigned even if email fails
    }

    return res.status(200).json({
      success: true,
      message: "Delivery boy assigned successfully. OTP sent to customer.",
      order: {
        _id: order._id,
        deliveryStatus: order.deliveryStatus,
        deliveryBoy: {
          _id: freeBoy._id,
          name: freeBoy.name,
          mobileNo: freeBoy.mobileNo,
        },
      },
    });
  } catch (error) {
    console.error("Assign Delivery Boy Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to assign delivery boy",
      error: error.message,
    });
  }
};

// Get all deliveries assigned to a specific delivery boy
const getAssignedDeliveries = async (req, res) => {
  try {
    const { deliveryBoyId } = req.params;

    if (!deliveryBoyId) {
      return res.status(400).json({
        success: false,
        message: "Delivery boy ID is required",
      });
    }

    // Verify the delivery boy exists
    const deliveryBoy = await User.findOne({
      _id: deliveryBoyId,
      role: "delivery boy",
    });

    if (!deliveryBoy) {
      return res.status(404).json({
        success: false,
        message: "Delivery boy not found",
      });
    }

    // Find all orders assigned to this delivery boy
    const assignedOrders = await orderDetails
      .find({ deliveryBoyId })
      .populate("userId", "name email mobileNo location")
      .populate("cartItems.productId", "name price image")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: assignedOrders.length,
      deliveryBoy: {
        _id: deliveryBoy._id,
        name: deliveryBoy.name,
        isAvailable: deliveryBoy.isAvailable,
      },
      assignedOrders,
    });
  } catch (error) {
    console.error("Get Assigned Deliveries Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch assigned deliveries",
      error: error.message,
    });
  }
};

// Get all assigned deliveries by city
const getAssignedDeliveriesByCity = async (req, res) => {
  try {
    const { city } = req.body;

    if (!city) {
      return res.status(400).json({
        success: false,
        message: "City is required in the request body",
      });
    }

    // Find all delivery boys in this city
    const deliveryBoys = await User.find({
      location: city,
      role: "delivery boy",
    }).select("_id name");

    if (deliveryBoys.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No delivery personnel found in this city",
      });
    }

    // Get the IDs of all delivery boys
    const deliveryBoyIds = deliveryBoys.map((boy) => boy._id);

    // Find all orders assigned to any delivery boy in this city
    const assignedOrders = await orderDetails
      .find({
        deliveryBoyId: { $in: deliveryBoyIds },
      })
      .populate("userId", "name email mobileNo location")
      .populate("cartItems.productId", "name price city image")
      .populate("deliveryBoyId", "name mobileNo location isAvailable");

    return res.status(200).json({
      success: true,
      count: assignedOrders.length,
      assignedOrders,
    });
  } catch (error) {
    console.error("Get Assigned Deliveries By City Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch assigned deliveries by city",
      error: error.message,
    });
  }
};

// Update delivery status (and free up delivery boy when delivered/cancelled)
const updateDeliveryStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;

    if (!orderId || !status) {
      return res.status(400).json({
        success: false,
        message: "Order ID and status are required",
      });
    }

    // Validate status against the model enum
    const validStatuses = [
      "PROCESSING",
      "SHIPPED",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid status. Must be one of: " + validStatuses.join(", "),
      });
    }

    const order = await orderDetails.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.deliveryStatus = status;

    // If delivered or cancelled, free up the delivery boy
    if (status === "DELIVERED" || status === "CANCELLED") {
      if (order.deliveryBoyId) {
        await User.findByIdAndUpdate(order.deliveryBoyId, {
          isAvailable: true,
        });
      }
      // Clean up Redis OTP key
      try {
        await redisClient.del(`delivery_otp:${orderId}`);
      } catch (redisError) {
        console.error("Redis OTP cleanup failed:", redisError);
      }
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Delivery status updated successfully",
      order: {
        _id: order._id,
        deliveryStatus: order.deliveryStatus,
      },
    });
  } catch (error) {
    console.error("Update Delivery Status Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update delivery status",
      error: error.message,
    });
  }
};

// Verify delivery OTP using Redis (delivery boy submits OTP given by customer)
const verifyDeliveryOTP = async (req, res) => {
  try {
    const { orderId, otp } = req.body;

    if (!orderId || !otp) {
      return res.status(400).json({
        success: false,
        message: "Order ID and OTP are required",
      });
    }

    const order = await orderDetails.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check if order is in correct status
    if (order.deliveryStatus === "DELIVERED") {
      return res.status(400).json({
        success: false,
        message: "Delivery already completed for this order",
      });
    }

    // Fetch OTP from Redis
    const redisKey = `delivery_otp:${orderId}`;
    let storedOtp;
    try {
      storedOtp = await redisClient.get(redisKey);
    } catch (redisError) {
      console.error("Redis OTP fetch failed:", redisError);
      return res.status(500).json({
        success: false,
        message: "Failed to verify OTP. Please try again.",
      });
    }

    // Check if OTP exists in Redis (might have expired)
    if (!storedOtp) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired or not generated. Please request a new one.",
      });
    }

    // Check if OTP matches
    if (storedOtp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    // OTP is valid — mark delivery as completed
    order.deliveryStatus = "DELIVERED";
    await order.save();

    // Free up the delivery boy
    if (order.deliveryBoyId) {
      await User.findByIdAndUpdate(order.deliveryBoyId, {
        isAvailable: true,
      });
    }

    // Delete the OTP from Redis (one-time use)
    try {
      await redisClient.del(redisKey);
    } catch (redisError) {
      console.error("Redis OTP cleanup failed:", redisError);
    }

    return res.status(200).json({
      success: true,
      message: "Delivery verified successfully. Order marked as DELIVERED.",
      order: {
        _id: order._id,
        deliveryStatus: order.deliveryStatus,
      },
    });
  } catch (error) {
    console.error("Verify Delivery OTP Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to verify delivery OTP",
      error: error.message,
    });
  }
};

// Get delivery statistics (global - total orders, pending, delivered, etc.)
const getDeliveryStats = async (req, res) => {
  try {
    const totalOrders = await orderDetails.countDocuments();
    const processingCount = await orderDetails.countDocuments({
      deliveryStatus: "PROCESSING",
    });
    const shippedCount = await orderDetails.countDocuments({
      deliveryStatus: "SHIPPED",
    });
    const outForDeliveryCount = await orderDetails.countDocuments({
      deliveryStatus: "OUT_FOR_DELIVERY",
    });
    const deliveredCount = await orderDetails.countDocuments({
      deliveryStatus: "DELIVERED",
    });
    const cancelledCount = await orderDetails.countDocuments({
      deliveryStatus: "CANCELLED",
    });

    const totalDeliveryBoys = await User.countDocuments({
      role: "delivery boy",
      isVerifiedByAdmin: true,
    });
    const freeDeliveryBoys = await User.countDocuments({
      role: "delivery boy",
      isVerifiedByAdmin: true,
      isAvailable: true,
    });
    const busyDeliveryBoys = await User.countDocuments({
      role: "delivery boy",
      isVerifiedByAdmin: true,
      isAvailable: false,
    });

    return res.status(200).json({
      success: true,
      stats: {
        orders: {
          total: totalOrders,
          processing: processingCount,
          shipped: shippedCount,
          outForDelivery: outForDeliveryCount,
          delivered: deliveredCount,
          cancelled: cancelledCount,
        },
        deliveryBoys: {
          total: totalDeliveryBoys,
          free: freeDeliveryBoys,
          busy: busyDeliveryBoys,
        },
      },
    });
  } catch (error) {
    console.error("Get Delivery Stats Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery statistics",
      error: error.message,
    });
  }
};

// Get delivery statistics by city
const getDeliveryStatsByCity = async (req, res) => {
  try {
    const { city } = req.body;

    if (!city) {
      return res.status(400).json({
        success: false,
        message: "City is required in the request body",
      });
    }

    // Find all delivery personnel in this city
    const deliveryBoys = await User.find({
      location: city,
      role: "delivery boy",
      isVerifiedByAdmin: true,
    }).select("_id");

    if (deliveryBoys.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No delivery personnel found in this city",
      });
    }

    const deliveryBoyIds = deliveryBoys.map((boy) => boy._id);

    // Count orders by status
    const processingCount = await orderDetails.countDocuments({
      deliveryBoyId: { $in: deliveryBoyIds },
      deliveryStatus: "PROCESSING",
    });

    const outForDeliveryCount = await orderDetails.countDocuments({
      deliveryBoyId: { $in: deliveryBoyIds },
      deliveryStatus: "OUT_FOR_DELIVERY",
    });

    const deliveredCount = await orderDetails.countDocuments({
      deliveryBoyId: { $in: deliveryBoyIds },
      deliveryStatus: "DELIVERED",
    });

    const cancelledCount = await orderDetails.countDocuments({
      deliveryBoyId: { $in: deliveryBoyIds },
      deliveryStatus: "CANCELLED",
    });

    // Total orders
    const totalAssigned =
      processingCount + outForDeliveryCount + deliveredCount + cancelledCount;

    // Free vs busy delivery boys in this city
    const freeCount = await User.countDocuments({
      location: city,
      role: "delivery boy",
      isVerifiedByAdmin: true,
      isAvailable: true,
    });

    const busyCount = await User.countDocuments({
      location: city,
      role: "delivery boy",
      isVerifiedByAdmin: true,
      isAvailable: false,
    });

    return res.status(200).json({
      success: true,
      stats: {
        totalAssigned,
        processing: processingCount,
        outForDelivery: outForDeliveryCount,
        delivered: deliveredCount,
        cancelled: cancelledCount,
        deliveryBoys: {
          total: deliveryBoys.length,
          free: freeCount,
          busy: busyCount,
        },
      },
    });
  } catch (error) {
    console.error("Get Delivery Stats By City Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch delivery statistics by city",
      error: error.message,
    });
  }
};

const addDeliveryBoy = async (req, res) => {
  try {
    const { name, email, mobileNo, password, location } = req.body;
    if (!name || !email || !mobileNo || !password || !location) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already exists" });
    }

    const existingMobile = await User.findOne({ mobileNo });
    if (existingMobile) {
      return res.status(400).json({ success: false, message: "Mobile number already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const deliveryBoy = await User.create({
      name,
      email,
      mobileNo,
      password: hashedPassword,
      role: "delivery boy",
      location,
      isVerifiedByAdmin: true,
      isAvailable: true,
    });

    return res.status(201).json({
      success: true,
      message: "Delivery boy added successfully",
      deliveryBoy,
    });
  } catch (error) {
    console.error("Add Delivery Boy Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to add delivery boy",
      error: error.message,
    });
  }
};

module.exports = {
  defaultAdmin,
  adminLogin,
  getAdmin,
  getUnverifiedFarmers,
  getUnverifiedDelivery,
  verifyFarmer,
  verifyDelivery,
  logoutAdmin,
  getAllOrders,
  getOrdersByCity,
  getAllDeliveryBoys,
  getDeliveryBoysByCity,
  assignDeliveryBoy,
  getAssignedDeliveries,
  getAssignedDeliveriesByCity,
  updateDeliveryStatus,
  verifyDeliveryOTP,
  getDeliveryStats,
  getDeliveryStatsByCity,
  addDeliveryBoy,
};
