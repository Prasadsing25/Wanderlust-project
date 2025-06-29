//Initialize the database with sample data
const mongoose = require("mongoose");
const initData = require("./data.js");
const listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
async function main() {
    await mongoose.connect(MONGO_URL);
}

main().then( () => {
    console.log("Connected to DataBase");
}).catch( (err) => {
    console.log(err);
});

const initDB = async () => {
    initData.data = initData.data.map( (obj) => ({...obj, owner: "6855384fe458aea9677de0d6"}));
    await listing.deleteMany({});
    await listing.insertMany(initData.data)
    console.log("Data was initialized");
};

initDB();