const express = require("express");
const isAuth = require("../middlewares/isAuth");
const {
  adminLogin,
  getAdmin,
  logoutAdmin,
  getUnverifiedFarmers,
  getUnverifiedDelivery,
  verifyFarmer,
  verifyDelivery,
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
} = require("../controllers/adminControllers");

const router = express.Router();

//Authentication
router.post("/login", adminLogin);
router.get("/profile", isAuth, getAdmin);
router.post("/logout", isAuth, logoutAdmin);

//Verification
router.get("/unverified-farmers", isAuth, getUnverifiedFarmers);
router.get("/unverified-delivery", isAuth, getUnverifiedDelivery);
router.put("/verify-farmer/:userId", isAuth, verifyFarmer);
router.put("/verify-delivery/:userId", isAuth, verifyDelivery);

//Delivery Management
router.get("/orders", isAuth, getAllOrders);
router.post("/orders-by-city", isAuth, getOrdersByCity);
router.get("/delivery-boys", isAuth, getAllDeliveryBoys);
router.post("/add-delivery-boy", isAuth, addDeliveryBoy);
router.post("/delivery-boys-by-city", isAuth, getDeliveryBoysByCity);
router.post("/assign-delivery", isAuth, assignDeliveryBoy);
router.get("/assigned-deliveries/:deliveryBoyId", isAuth, getAssignedDeliveries);
router.post("/assigned-deliveries-by-city", isAuth, getAssignedDeliveriesByCity);
router.put("/update-delivery-status", isAuth, updateDeliveryStatus);
router.post("/verify-delivery-otp", isAuth, verifyDeliveryOTP);
router.get("/delivery-stats", isAuth, getDeliveryStats);
router.post("/delivery-stats-by-city", isAuth, getDeliveryStatsByCity);

module.exports = router;
