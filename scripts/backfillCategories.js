require('dotenv').config();
const mongoose = require('mongoose');
const Listing = require('../models/listing');

const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/wanderlust';

const mapping = [
  {cat: 'Arctic', keywords: ['arctic','snow','ice','nordic','svalbard','polar']},
  {cat: 'Rooms', keywords: ['room','bed','suite']},
  {cat: 'Iconic cities', keywords: ['city','downtown','urban','metropolis']},
  {cat: 'Mountain Cities', keywords: ['mountain','hill','alpine']},
  {cat: 'Castles', keywords: ['castle','fort','palace']},
  {cat: 'Camping', keywords: ['camp','camping','tent']},
  {cat: 'Amazing pools', keywords: ['pool','swim','swimming']},
  {cat: 'farms', keywords: ['farm','farms','cow','agri','agriculture']},
];

function detectCategory(text){
  if(!text) return null;
  const t = text.toLowerCase();
  for(const m of mapping){
    for(const k of m.keywords){
      if(t.includes(k)) return m.cat;
    }
  }
  return null;
}

async function main(){
  await mongoose.connect(MONGO_URL, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to DB');
  const listings = await Listing.find({ $or: [ { category: { $exists: false } }, { category: '' }, { category: null } ] });
  console.log(`Found ${listings.length} listings without category`);
  let updated = 0;
  for(const l of listings){
    const text = [l.title, l.description, l.location, l.country].filter(Boolean).join(' ');
    const cat = detectCategory(text);
    if(cat){
      l.category = cat;
      await l.save();
      updated++;
      console.log(`Updated ${l._id} -> ${cat}`);
    } else {
      console.log(`No category detected for ${l._id}`);
    }
  }
  console.log(`Updated ${updated} listings`);
  await mongoose.disconnect();
}

main().catch(err=>{console.error(err);process.exit(1)});
