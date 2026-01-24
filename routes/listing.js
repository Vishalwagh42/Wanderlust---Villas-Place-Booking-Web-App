//this is for restructuring listings
const express=require("express");
const router=express.Router();
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema,reviewSchema}=require("../schema.js");
const Listing =require("../models/listing.js");
const {isLoggedIn,isOwner,validateListing}=require("../middleware.js")
const multer  = require('multer')
const {cloudinary,storage}=require("../cloudConfig.js");
const upload = multer({ storage });
const fetch = require('node-fetch');

//listing rout
router.get("/",async(req,res)=>{
    const filter = {};
    if (req.query.category) {
        filter.category = req.query.category;
    }
    if (req.query.search) {
        filter.title = { $regex: req.query.search, $options: 'i' };
    }
    const allListings=await Listing.find(filter);
    res.render("listings/index",{ allListings, selectedCategory: req.query.category || '', search: req.query.search || '' });
});
//creat rout
router.post(
    "/",isLoggedIn,
    upload.single('listing[image]'),
    validateListing,

    wrapAsync(async (req, res, next) => {
        let url=req.file.path;
        let filename=req.file.filename;
       
        const newListing = new Listing(req.body.listing);
          newListing.owner = req.user._id; 
          newListing.image = {url, filename};
          
        

          await newListing.save();
        req.flash("success","New Listing Created!");
        res.redirect("/listings");
    })
);

       
    //create rout
router.get("/new",isLoggedIn,(req,res)=>{
    res.render("listings/new");
});

    //show rout
router.get("/:id", wrapAsync(async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id).
  populate({path:"reviews",
    populate:{path:"author"},
  }).
  populate("owner"); // populate reviews
  if (!listing){
    req.flash("error","Listing you requested does not exist");
     return res.redirect("/listings")
  }
   console.log(listing);
  res.render("listings/show", { listing });
}));


//edit rout
router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(async(req,res)=>{
    let {id}=req.params;
    const listing=await Listing.findById(id).populate("reviews");
    if (!listing){
    req.flash("error","Listing you requested does not exist");
     return res.redirect("/listings")
  }
    res.render("listings/edit",{listing});
}));
//update rout
router.put("/:id",isLoggedIn,
    isOwner,
    validateListing,
    upload.single('listing[image]'),
    
    wrapAsync(async(req,res)=>{
         let {id}=req.params;
    let listing=await Listing.findByIdAndUpdate(id,{...req.body.listing} ,{ new: true } );

    
    if(typeof req.file !== 'undefined'){
        let url=req.file.path;
        let filename=req.file.filename;
        listing.image={url,filename};
        await listing.save();
    }
    
     req.flash("success"," Listing Updated!");
    res.redirect(`/listings/${id}`);
}));
//delete rout
router.delete("/:id",isLoggedIn,isOwner,wrapAsync(async(req,res)=>{
    const {id}=req.params;
    let deletelisting=await Listing.findByIdAndDelete(id);
     req.flash("success","Listing deleted Created!");
    res.redirect("/listings");
    
}));
module.exports=router;
