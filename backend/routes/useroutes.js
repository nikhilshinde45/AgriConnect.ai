const express = require("express");
const {
  registerWithOtp,
  verifyOtpAndRegister,
  loginUser,
  forgetPassword,
  resetPassword,
  logoutUser,
  myProfile,
  userProfile,
  updateProfile,
} = require("../controllers/userControllers");
const isAuth = require("../middlewares/isAuth");

const router = express.Router();

//Authentication 
router.post("/register",registerWithOtp);
router.post("/verify-otp",verifyOtpAndRegister);
router.post("/login",loginUser);
router.post("/forget-password",forgetPassword);
router.post("/reset-password",resetPassword);

//profile
router.get("/my-profile",isAuth,myProfile);
router.get("/profile/:id",isAuth,userProfile);
router.put("/update-profile",isAuth,updateProfile);

//logout
router.post("/logout",isAuth,logoutUser);

module.exports = router;