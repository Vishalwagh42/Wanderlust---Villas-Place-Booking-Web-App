const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review=require("./review.js");
const { required } = require("joi");

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  
  image: {
    url:String,
    filename: String,
    
   },


  price: Number,
  category: String,
  location: String,
  country: String,
  reviews:[
    {
      type:mongoose.Schema.Types.ObjectId,
      ref:"Review",
    }
  ],
  owner:{
     type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true 
  },
});
//this is to delet reviews attached to listings
listingSchema.post("findOneAndDelete",async(listing)=>{
  if(listing){
    await Review.deleteMany({_id:{$in:listing.reviews}});
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;