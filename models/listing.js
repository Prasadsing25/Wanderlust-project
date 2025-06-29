//Step 5: Create a Mongoose schema and model for the listing
const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const Review = require("./review.js")

const listingSchema = new Schema({
    title: {
        type: String,
        required: true,
    },
    description: String,
    image: {
        // type: String,
        // default: "/images/default_image.jpg",
        // set: (v) => v && v.trim() !== "" ? v : undefined, // Let default apply if empty
        
        //this is for cloudinary data save to mongoDb
        url: String,
        filename: String
        },
        
    price: Number,
    location: String,
    country: String,
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        }
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    // category: {
    //     type: String,
    //     enum:["mountains", "arctic", ""]
    // }
});


//for delete a reviews from a listings also
listingSchema.post("findOneAndDelete", async(listing) => {
    if (listing) {
        await Review.deleteMany({_id: {$in: listing.reviews}});
    }
})

const listing = mongoose.model("listing", listingSchema);
module.exports = listing;