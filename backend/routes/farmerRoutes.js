const express = require("express");
const isAuth = require("../middlewares/isAuth");
const uploadFile = require("../middlewares/multer");
const {
  addProduct,
  getAllProducts,
  getMyProducts,
  deleteProduct,
  editProduct,
  getFarmerOrders,
} = require("../controllers/farmercontrollers");

const router = express.Router();

//Products
router.post("/product", isAuth, uploadFile, addProduct);
router.get("/products", isAuth, getAllProducts);
router.get("/my-products", isAuth, getMyProducts);
router.delete("/product/:productId", isAuth, deleteProduct);
router.put("/product/:productId", isAuth, editProduct);

//Orders
router.get("/orders", isAuth, getFarmerOrders);

module.exports = router;
