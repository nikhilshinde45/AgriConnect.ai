const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    weight: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0, //prevents negative price
    },
    discount: {
      type: Boolean,
      default: false,
    },
    quantityForDiscount: {
      type: Number,
      min: 1,
      required: function () {
        return this.discount === true;
      },
    },
    discountPercentage: {
      type: Number,
      min: 1,
      max: 100,
      required: function () {
        return this.discount === true;
      },
    },
    city: {
      type: String,
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId, //Releationship
      ref: "User", //Links Product-farmer
      required: true,
    },
    image: {
      id: String,
      url: String,
    },
    notes: {
      type: String,
      default: "",
    },
    minlife: {
      type: Number,
      required: true,
      min: 0,
    },
    maxlife: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (value) {
          return value >= this.minlife;
        },
        message: "maxlife must be greater than or equal to minlife",
      },
    },
    quantityUnit: {
      type: String,
      default: "",
    },
    expiryDate: {
      type: Date,
      required: true,
      default: function () {
        return new Date(Date.now() + this.maxlife * 24 * 60 * 60 * 1000);
      },
      index: { expires: 0 }, //TTL INDEX MongoDB automatically deletes document
    },
  },
  { timestamps: true },
);

const Product = mongoose.model("Product", productSchema);

module.exports = { Product };
