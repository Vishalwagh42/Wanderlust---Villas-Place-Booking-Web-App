require('dotenv').config();
const mongoose = require('mongoose');
const fetch = require('node-fetch');
const Listing = require('../models/listing');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/wanderlust';
const KEY = process.env.GOOGLE_MAPS_API_KEY;

if (!KEY) {
  console.error('ERROR: set GOOGLE_MAPS_API_KEY in your environment');
  process.exit(1);
}

async function geocodeAddress(address) {
  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (json.results && json.results[0]) return json.results[0].geometry.location;
  return null;
}

async function main() {
  await mongoose.connect(MONGO_URL, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to DB');
  const listings = await Listing.find({ $or: [ { coordinates: { $exists: false } }, { 'coordinates.lat': { $exists: false } } ] });
  console.log(`Found ${listings.length} listings missing coordinates`);
  for (const l of listings) {
    if (!l.location) {
      console.log(`Skipping ${l._id}: no location`);
      continue;
    }
    try {
      const loc = await geocodeAddress(l.location);
      if (loc) {
        l.coordinates = { lat: loc.lat, lng: loc.lng };
        await l.save();
        console.log(`Updated ${l._id} -> ${loc.lat}, ${loc.lng}`);
      } else {
        console.log(`No geocode result for ${l._id} (${l.location})`);
      }
    } catch (e) {
      console.error(`Error geocoding ${l._id}:`, e.message || e);
    }
  }
  await mongoose.disconnect();
  console.log('Done');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
