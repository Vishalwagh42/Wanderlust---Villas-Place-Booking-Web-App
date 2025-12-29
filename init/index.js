const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  await Listing.deleteMany({});
  const USER_ID = new mongoose.Types.ObjectId("6904a78b273627213268451d");
initData.data=initData.data.map((obj)=>({
  ...obj,
  owner:USER_ID,
    image: {           // ✅ KEEP THE OBJECT EXACTLY
      filename: obj.image.filename || "listingimage",
      url: obj.image.url
    }
}));
  await Listing.insertMany(initData.data);
  console.log("data was initialized");
};

initDB();