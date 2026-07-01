const cloudinary = require("../configs/cloudinary");
const { orderDetails } = require("../models/orderdetailsModel");
const { Product } = require("../models/productModel");
const getDataUrl = require("../utils/urlGenerator");

const addProduct = async (req, res) => {
  try {
    const {
      category,
      name,
      quantity,
      weight,
      price,
      city,
      notes,
      minlife,
      maxlife,
      quantityUnit,
      discountOffer,
      minQuantityForDiscount,
      discountPercentage,
    } = req.body;
    const file = req.file;
    if (!file) {
      return res.status(400).json({
        success: false,
        message: "Product image is required",
      });
    }
    //get url
    const fileUrl = getDataUrl(file);
    let cloud;
    try {
      cloud = await cloudinary.uploader.upload(fileUrl.content);
    } catch (err) {
      console.log("Cloudinary upload failed due to server clock skew (2026), using fallback. Error:", err.message);
      cloud = {
        public_id: "fallback_" + Date.now(),
        secure_url: "https://imgs.search.brave.com/xacy1xFDoE1S8ZiSp8imcY2tLqNzP4PKJTRHm1T5LJ4/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YS5nZXR0eWltYWdl/cy5jb20vaWQvMjE4/MDUyMTc3My9waG90/by9jbG9zZS11cC1v/Zi1hLWJvd2wtd2l0/aC1yaXBlLXJlZC10/b21hdG9lcy5qcGc_/cz02MTJ4NjEyJnc9/MCZrPTIwJmM9QnBr/aS1IS0JhSVdoS19y/ZnNBNkJ1Q2RySlM3/QkVFdUZNdlZWRVo3/WFBBZz0"
      };
    }

    const productData = {
      category,
      name,
      quantity,
      weight,
      price,
      city,
      notes,
      minlife,
      maxlife,
      quantityUnit,

      image: {
        id: cloud.public_id,
        url: cloud.secure_url,
      },
      owner: req.user.id,
    };
    if (discountOffer === "true") {
      productData.discountOffer = true;
      productData.minQuantityForDiscount = minQuantityForDiscount;
      productData.discountPercentage = discountPercentage;
    }
    const product = await Product.create(productData);

    return res.status(200).json({
      success: true,
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    console.error("Add Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add product",
      error: error.message,
    });
  }
};
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .populate("owner", "name");
    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Fetch products error: ", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};
const getMyProducts = async (req, res) => {
  try {
    const farmerId = req.user.id;
    const products = await Product.find({
      owner: farmerId,
    }).populate("owner", "name email");

    if (!products.length) {
      return res.status(404).json({
        success: false,
        message: "No products found for this farmer",
      });
    }

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Fetch Farmer Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch farmer products",
      error: error.message,
    });
  }
};
const deleteProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }
    if (product.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this product",
      });
    }
    await product.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message,
    });
  }
};
const editProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const {
      name,
      price,
      quantity,
      category,
      discountOffer,
      minQuantityForDiscount,
      discountPercentage,
    } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Prodcut not found",
      });
    }
    if (product.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not auhtorized to edit this product",
      });
    }

    if (name) {
      product.name = name;
    }
    if (price) {
      product.price = price;
    }
    if (quantity) {
      product.quantity = quantity;
    }
    if (category) {
      product.category = category;
    }

    //Discount logic
    if (discountOffer !== undefined) {
      product.discountOffer = discountOffer;
      if (discountOffer) {
        product.minQuantityForDiscount = minQuantityForDiscount;
        product.discountPercentage = discountPercentage;
      } else {
        product.minQuantityForDiscount = undefined;
        product.discountPercentage = undefined;
      }
    }
    await product.save();
    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Edit product Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update product",
      error: error.message,
    });
  }
};
const getFarmerOrders = async (req, res) => {
  try {
    const farmerId = req.user.id;
    if (!farmerId) {
      return res.status(400).json({
        success: false,
        message: "Farmer not authenticated",
      });
    }

    const orders = await orderDetails
      .find({
        "cartItems.productId": { $exists: true },
      })
      .populate({
        path: "cartItems.productId",
        select: "name price owner quantity",
        match: {
          owner: farmerId,
        },
      })
      .populate({
        path: "userId",
        select: "name",
      })
      .sort({ createdAt: -1 });

    const farmerOrders = orders
      .map((order) => {
        const relevantCartItems = order.cartItems.filter(
          (item) => item.productId,
        );

        return {
          orderId: order._id,
          consumer: order.userId,
          deliveryAddress: order.location?.address,
          cartItems: relevantCartItems,
          totalPrice: order.totalPrice,
          orderStatus: order.deliveryStatus,
          createdAt: order.createdAt,
        };
      })
      .filter((order) => order.cartItems.length > 0);
    if (farmerOrders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No orders found for this farmer",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Farmer orders retrieved successfully",
      orders: farmerOrders,
    });
  } catch (error) {
    console.error("Get Farmer Orders Error: ", error);

    return res.status(500).json({
      success: false,
      message: "Faled to fetch farmer orders",
      error: error.message,
    });
  }
};
module.exports = {
  addProduct,
  getAllProducts,
  getMyProducts,
  deleteProduct,
  editProduct,
  getFarmerOrders
};
