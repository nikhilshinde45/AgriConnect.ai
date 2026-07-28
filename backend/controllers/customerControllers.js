const { Cart } = require("../models/cartModel");
const { Product } = require("../models/productModel");
const { orderDetails } = require("../models/orderdetailsModel");
const { User } = require("../models/userModel");

const { getLocationCoordinates } = require("../utils/locationUtils");
const { getRoadDistance } = require("../utils/distanceUtils");
const { calculateDeliveryFee } = require("../utils/deliveryfeeUtils");

const addCart = async (req, res) => {
  try {
    const { productId, quantity, price, remove } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    let cart = await Cart.findOne({
      consumer: req.user.id,
    });
    //if cart does not exist
    if (!cart) {
      cart = await Cart.create({
        consumer: req.user.id,
        items: [],
      });
    }

    //remove product
    if (remove) {
      cart.items = cart.items.filter(
        (item) => item.productId.toString() !== productId,
      );
      await cart.save();
      return res.status(200).json({
        success: true,
        message: "Product removed from cart successfully",
        cart,
      });
    }
    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity",
      });
    }

    //if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const exisitingProduct = cart.items.find(
      (item) => item.productId.toString() === productId,
    );

    if (exisitingProduct) {
      exisitingProduct.quantity += Number(quantity);
      if (price) {
        exisitingProduct.price = price;
      }
      if (exisitingProduct.quantity > product.quantity) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock available",
        });
      }
    } else {
      if (quantity > product.quantity) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock availabel",
        });
      }

      cart.items.push({
        productId,
        quantity,
        price,
      });
    }

    await cart.save();
    return res.status(200).json({
      success: true,
      message: "Cart updated successfully",
      cart,
    });
  } catch (error) {
    console.error("Add Cart Error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update cart",
      error: error.message,
    });
  }
};

const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({
      consumer: req.user.id,
    }).populate("items.productId");
    if (!cart) {
      return res.status(200).json({
        success: true,
        cart: {
          items: [],
          totalPrice: 0,
        },
      });
    }

    return res.status(200).json({
      success: true,
      cart,
    });
  } catch (error) {
    console.error("Get Cart Error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch cart",
      error: error.message,
    });
  }
};
const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      consumer: req.user.id,
    });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }
    cart.items = [];
    await cart.save();
    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      cart,
    });
  } catch (error) {
    console.error("Clear Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to clear cart",
      error: error.message,
    });
  }
};
const searchProducts = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const products = await Product.find({
      name: {
        $regex: query,
        $options: "i",
      },
    }).populate("owner", "name");

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Search Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search products",
      error: error.message,
    });
  }
};
const updateLocation = async (req, res) => {
  try {
    const { location } = req.body;
    if (!location || location.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Valid location is required",
      });
    }
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    user.location = location;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Location updated successfully",
      location: user.location,
    });
  } catch (error) {
    console.error("Update Location Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update location",
      error: error.message,
    });
  }
};
const getLocation = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      location: user.location || "",
    });
  } catch (error) {
    console.error("Get Location Error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch location",
      error: error.message,
    });
  }
};

const HUB_LOCATION = {
  latitude: 18.45778632874901, // Example latitude of your hub
  longitude: 73.85077995089597, // Example longitude of your hub
};

const saveOrder = async (req, res) => {
  try {
    const { cartItems, totalPrice: subTotal, locationAddress } = req.body;
    const userId = req.user.id;
    if (!cartItems || !subTotal || !locationAddress) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    //get customer coordinates
    const { latitude, longitude } =
      await getLocationCoordinates(locationAddress);

    const { distanceInKm, durationInMinutes } = await getRoadDistance(
      latitude,
      longitude,
      HUB_LOCATION.latitude,
      HUB_LOCATION.longitude,
    );

    //calculate delivery fee
    const deliveryFee = calculateDeliveryFee(distanceInKm);

    const totalPrice = subTotal + deliveryFee;
    for (const item of cartItems) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product ${item.productId} not found`,
        });
      }
      if (product.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`,
        });
      }
      product.quantity -= item.quantity;

      if (product.quantity === 0) {
        await Product.findByIdAndDelete(item.productId);
      } else {
        await product.save();
      }
    }

    //create order
    const order = await orderDetails.create({
      userId,
      cartItems,
      subTotal,
      deliveryFee,
      totalPrice,
      location: {
        address: locationAddress,
        coordinates: [longitude, latitude],
      },
      paymentStatus: "PENDING",
    });

    //Clear cart
    await Cart.findOneAndUpdate(
      { consumer: userId },
      {
        items: [],
        totalPrice: 0,
      },
    );

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
      deliveryFee,
      subTotal,
      totalPrice,
      distanceInKm,
      durationInMinutes,
    });
  } catch (error) {
    console.error("Save Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to place order",
      error: error.message,
    });
  }
};
const getDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }
    const latestOrder = await orderDetails
      .findOne({
        userId,
      })
      .populate("cartItems.productId", "name price image")
      .sort({ createdAt: -1 });

    if (!latestOrder) {
      return res.status(404).json({
        success: false,
        message: "No orders found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Latest order retrieved successfully",
      order: latestOrder,
    });
  } catch (error) {
    console.error("Get  Details Error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch the lates order",
      error: error.message,
    });
  }
};
const getDetailsAll = async (req, res) => {
  try {
    const userId = req.user.id;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }
    const allorders = await orderDetails
      .find({ userId })
      .populate("cartItems.productId", "name price image")
      .sort({ createdAt: -1 });

    if (!allorders || allorders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No orders found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Orders retrieved successfully",
      orders: allorders,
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
const deleteExpiredProducts = async (req, res) => {
  try {
    const result = await Product.deleteMany({
      expiryDate: { $lt: new Date() },
    });
    return res.status(200).json({
      success: true,
      message: `${result.deletedCount} expired products deleted successfully`,
    });
  } catch (error) {
    console.error("Delete Expired Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete expired products",
      error: error.message,
    });
  }
};

const updatePaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { paymentStatus, paymentMethod } = req.body;

    const userId = req.user.id;
    const order = await orderDetails.findOne({
      _id: orderId,
      userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }
    order.paymentStatus = paymentStatus;
    order.paymentMethod = paymentMethod;
    order.paymentUpdatedAt = new Date();

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment status updated successfully",
      order,
    });
  } catch (error) {
    console.error("Update payment status error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update payment status",
      error: error.message,
    });
  }
};
const calculateDelivery = async (req, res) => {
  try {
    const { locationAddress } = req.body;
    if (!locationAddress) {
      return res.status(400).json({
        success: false,
        message: "Location address is required",
      });
    }

    const { latitude, longitude } =
      await getLocationCoordinates(locationAddress);

    const { distanceInKm, durationInMinutes } = await getRoadDistance(
      latitude,
      longitude,
      HUB_LOCATION.latitude,
      HUB_LOCATION.longitude,
    );

    const deliveryFee = calculateDeliveryFee(distanceInKm);

    return res.status(200).json({
      success: true,
      deliveryFee,
      distanceInKm,
      durationInMinutes,
    });
  } catch (error) {
    console.error("Calculate Delivery Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to calculate delivery fee",
      error: error.message,
    });
  }
};

const getOrderReceipt = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id;

    const order = await orderDetails
      .findOne({ _id: orderId, userId })
      .populate("cartItems.productId", "name price image owner")
      .populate("userId", "name email mobileNo");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      receipt: {
        orderId: order._id,
        orderDate: order.createdAt,
        customer: {
          name: order.userId?.name,
          email: order.userId?.email,
          mobile: order.userId?.mobileNo,
        },
        items: order.cartItems.map((item) => ({
          name: item.productId?.name || "Product",
          image: item.productId?.image,
          quantity: item.quantity,
          unitPrice: item.price,
          total: item.price * item.quantity,
        })),
        subTotal: order.subTotal,
        deliveryFee: order.deliveryFee,
        totalPrice: order.totalPrice,
        sourceAddress: "AgriConnect Hub, Sinhagad Road, Pune, Maharashtra",
        destinationAddress: order.location?.address,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        deliveryStatus: order.deliveryStatus,
        razorpayPaymentId: order.razorpayPaymentId,
      },
    });
  } catch (error) {
    console.error("Get Order Receipt Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch receipt",
      error: error.message,
    });
  }
};
module.exports = {
  addCart,
  getCart,
  clearCart,
  searchProducts,
  updateLocation,
  getLocation,
  saveOrder,
  getDetails,
  getDetailsAll,
  deleteExpiredProducts,
  updatePaymentStatus,
  calculateDelivery,
  getOrderReceipt,
};
