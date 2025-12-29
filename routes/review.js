//to resturcture the reviews
const express=require("express");
const router=express.Router({mergeParams: true});
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Review =require("../models/review.js");

const Listing =require("../models/listing.js");;
const { isLoggedIn, validateReview, isReviewAuthor } = require("../middleware.js");


//post review rount

router.post("/",
    isLoggedIn
    ,validateReview
    ,wrapAsync(async(req,res)=>{
    console.log(req.params.id);
   let listing= await Listing.findById(req.params.id);
   let newReview=new Review(req.body.review);
   newReview.author=req.user._id;
   listing.reviews.push(newReview);
   await newReview.save();
   await listing.save();
   console.log("new review saved");
    req.flash("success","New Review Created!");
   res.redirect(`/listings/${listing._id}`);
}));
//delet review rout
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(async(req,res)=>{
    let {id,reviewId}=req.params;
    await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}}) ;//to pull the review id if match with reviewId
    await Review.findByIdAndDelete(reviewId);
     req.flash("success","review Deleted!");
    res.redirect(`/listings/${id}`);
}))
 module.exports=router;