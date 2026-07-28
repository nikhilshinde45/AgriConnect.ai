const express = require("express");
const isAuth = require("../middlewares/isAuth");
const {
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
} = require("../controllers/customerControllers");

const router = express.Router();

//Cart
router.post("/cart", isAuth, addCart);
router.get("/cart", isAuth, getCart);
router.delete("/cart", isAuth, clearCart);

//Products
router.get("/search", isAuth, searchProducts);
router.delete("/expired-products", isAuth, deleteExpiredProducts);

//Location
router.put("/location", isAuth, updateLocation);
router.get("/location", isAuth, getLocation);

//Orders
router.post("/order/calculate-delivery", isAuth, calculateDelivery);
router.post("/order", isAuth, saveOrder);
router.get("/order/latest", isAuth, getDetails);
router.get("/orders", isAuth, getDetailsAll);
router.put("/order/payment/:orderId", isAuth, updatePaymentStatus);
router.get("/order/:orderId/receipt", isAuth, getOrderReceipt);

module.exports = router;
