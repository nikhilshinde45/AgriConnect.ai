const express = require("express");
const isAuth = require("../middlewares/isAuth");
const {
  createRazorpayOrder,
  verifyPayment,
  getPaymentDetails,
} = require("../controllers/paymentControllers");

const router = express.Router();

//Razorpay
router.post("/create-order", isAuth, createRazorpayOrder);
router.post("/verify", isAuth, verifyPayment);
router.post("/details", isAuth, getPaymentDetails);

module.exports = router;
