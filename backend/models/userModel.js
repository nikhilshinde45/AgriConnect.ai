const mongoose = require("mongoose");

const userschema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    mobileNo: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["customer", "farmer", "delivery boy"],
      required: true,
    },
    isVerifiedByAdmin: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

userschema.pre("save", function (next) {
  if (this.role === "customer") {
    this.isVerifiedByAdmin = undefined;
  }

  next();
});

const User = mongoose.model("User", userschema);

module.exports = { User };
