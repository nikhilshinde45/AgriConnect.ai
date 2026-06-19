const dotenv = require("dotenv");
dotenv.config();
const { User } = require("../models/userModel");
const generateToken = require("../middlewares/generateToken");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const jwt = require("jsonwebtoken");

const validator = require("validator");
const sendMail = require("../configs/mailconfig");
const { client } = require("../configs/redisconfig");
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

dotenv.config();

const registerWithOtp = async (req, res) => {
  try {
    const { name, email, mobile, password, role, location } = req.body;

    // Delivery Boy must provide location

    if (role === "delivery boy" && !location) {
      return res.status(400).json({
        message: "Location is required for delivery boy",
      });
    }

    if (!name || !email || !mobile || !password || !role) {
      return res.status(400).json({
        message: "All feilds are required",
      });
    }

    if (Array.isArray(email) || !validator.isEmail(email)) {
      return res.status(400).json({
        message: "Invalid email format",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "An account with this email already exists",
      });
    }
    const existingMobile = await User.findOne({
      mobileNo: mobile,
    });

    if (existingMobile) {
      return res.status(400).json({
        message: "Mobile number already exists",
      });
    }

    //OTP

    const otp = crypto.randomInt(100000, 1000000);
    console.log("Generated OTP:", otp);

    const hashedPassword = await bcrypt.hash(password, 10);

    //store in redis for 5 minutes

    await client.set(
      email,
      JSON.stringify({
        name,
        email,
        mobile,
        password: hashedPassword,
        role,
        location,
        otp,
      }),
      {
        EX: 300, //Automatic expiration
      },
    );

    await sendMail(email, otp);

    const token = jwt.sign({ email }, process.env.JWT_SEC, {
      expiresIn: "5m",
    });

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully. Please verify your email",
      token,
    });
  } catch (error) {
    console.error("Register OTP Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP",
      error: error.message,
    });
  }
};
const verifyOtpAndRegister = async (req, res) => {
  try {
    const { otp } = req.body;
    const { token } = req.body;

    if (!otp || !token) {
      return res.status(400).json({
        message: "OTP and token are required",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SEC);
    const email = decoded.email;

    //get user data from Redis
    const tempUserData = await client.get(email);
    if (!tempUserData) {
      return res.status(400).json({
        message: "OTP expired or no registration request found",
      });
    }

    const tempUser = JSON.parse(tempUserData);

    if (parseInt(tempUser.otp) !== parseInt(otp)) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    const user = await User.create({
      name: tempUser.name,
      email: tempUser.email,
      mobileNo: tempUser.mobile,
      password: tempUser.password,
      role: tempUser.role,
      location: tempUser.location,
    });

    //Remove user data from Redis
    await client.del(email);

    if (user.role === "farmer") {
      return res.status(201).json({
        user,
        message:
          "Farmer registered successfully. Admin approval required before login.",
      });
    }

    if (user.role === "delivery boy") {
      return res.status(201).json({
        user,
        message:
          "Delivery Boy registered successfully. Admin approval required before login.",
      });
    }
    const authtoken = generateToken(user);

    return res.status(201).json({
      user,
      token: authtoken,
      message: "User registered successfully",
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);

    return res.status(400).json({
      message: "Invalid or expired token",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        message: "Email, Password and Role are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Email or Password Incorrect",
      });
    }

    //compare pass
    const comaparePassword = await bcrypt.compare(password, user.password);

    if (!comaparePassword) {
      return res.status(400).json({
        message: "Email or Password Incorrect",
      });
    }

    //roles
    if (user.role !== role) {
      return res.status(400).json({
        message: "Role Incorrect",
      });
    }

    //aprrovals by admin
    if (user.role === "delivery boy" && !user.isVerifiedByAdmin) {
      return res.status(403).json({
        message: "Account not verified by admin",
      });
    }

    if (user.role === "farmer" && !user.isVerifiedByAdmin) {
      return res.status(403).json({
        message: "Account not verified by admin",
      });
    }

    //jwt
    const token = generateToken(user);
    return res.status(200).json({
      success: true,
      user,
      token,
      message: "Logged In Successfully",
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Login Failed",
      error: error.message,
    });
  }
};
const forgetPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (Array.isArray(email) || !validator.isEmail(email)) {
      return res.status(400).json({
        message: "Invalid email format",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "No user found with this email",
      });
    }

    //generate otp
    const otp = await crypto.randomInt(100000, 1000000);

    console.log("Password Reset OTP:", otp);

    //store it on redis
    await client.set(
      `reset:${email}`,
      JSON.stringify({
        otp,
      }),
      {
        EX: 300,
      },
    );

    await sendMail(email, otp);

    const token = jwt.sign({ email }, process.env.JWT_SEC, {
      expiresIn: "5m",
    });

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
      token,
    });
  } catch (error) {
    console.error("Forget Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send OTP",
      error: error.message,
    });
  }
};
const resetPassword = async (req, res) => {
  try {
    const { otp, password, token } = req.body;
    if (!password) {
      return res.status(400).json({
        message: "Password is required",
      });
    }
    if (!otp || !token) {
      return res.status(400).json({
        message: "OTP and token are required",
      });
    }

    let email;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SEC);
      email = decoded.email;
    } catch (error) {
      return res.status(400).json({
        message: "Invalid or expired token",
      });
    }

    //get otp from redis
    const tempUserData = await client.get(`reset:${email}`);

    if (!tempUserData) {
      return res.status(400).json({
        message: "OTP expired or no password reset request found",
      });
    }

    const tempUser = JSON.parse(tempUserData);

    //verify otp
    if (tempUser.otp.toString() !== otp.toString()) {
      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    //find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;

    await user.save();

    //remove otp
    await client.del(`reset:${email}`);

    return res.status(200).json({
      success: true,
      message: "Password reset successful",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to reset password",
      error: error.message,
    });
  }
};
const myProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("My Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
      error: error.message,
    });
  }
};
const userProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("User Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user profile",
      error: error.message,
    });
  }
};
const updateProfile = async (req, res) => {
  try {
    const { name, mobile, location } = req.body;

    //validations
    if (name && typeof name !== "string") {
      return res.status(400).json({
        message: "Invalid name format",
      });
    }

    if (mobile && !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        message: "Invalid mobile number format",
      });
    }
    if (location && typeof location !== "string") {
      return res.status(400).json({
        message: "Invalid location format",
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (mobile && mobile !== user.mobileNo) {
      const existingMobile = await User.findOne({ mobileNo: mobile });
      if (existingMobile) {
        return res.status(400).json({
          message: "Mobile number already exists",
        });
      }
    }
    if (name) {
      user.name = name;
    }
    if (mobile) {
      user.mobileNo = mobile;
    }
    if (location !== undefined && location !== null) {
      user.location = location;
    }
    await user.save();
    const updatedUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
      error: error.message,
    });
  }
};

const logoutUser = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "User logged out successfully",
    });
  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Logout failed",
      error: error.message,
    });
  }
};
module.exports = {
  registerWithOtp,
  verifyOtpAndRegister,
  loginUser,
  forgetPassword,
  resetPassword,
  myProfile,
  userProfile,
  updateProfile,
  logoutUser,
};
