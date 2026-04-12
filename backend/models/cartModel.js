const mongoose = require("mongoose");

const cartSchema = new mongoose.Schema({

  consumer:{
     type:mongoose.Schema.Types.ObjectId,
     ref:"User",
     required:true
  },
  items:[
    {
      productId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Product",
        required:true
      },
      price:{
        type:Number,
        required:true
      },
      quantity:{
         type:Number,
         required:true,
         min:1
      }
    }
  ],
  totalPrice:{
     type:Number,
     default:0
  }


},{timestamps:true});

cartSchema.pre("save",function(next){
  let total = 0;
  //loop to calculate totalprice of items in the cart
  for(let i = 0 ; i < this.items.length; i++){
      total += this.items[i].price * this.items[i].quantity;
  }

  this.totalPrice = total;
  next();

});

const Cart = mongoose.model("Cart",cartSchema);

module.exports = {Cart};