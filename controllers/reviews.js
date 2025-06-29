//reviews database require
const listing = require ("../models/listing.js");
const Review = require ("../models/review.js");


module.exports.createReview = async(req, res) => {
    let Listing = await listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    console.log(newReview);
    Listing.reviews.push(newReview);

    await newReview.save();
    await Listing.save();

    console.log("new Review saved");
    // res.send("New Review Saved");
    req.flash("success", "New Review created");
    res.redirect(`/listings/${Listing._id}`);
}

module.exports.destroyReview = async(req,res) => {
    let {id, reviewId} = req.params;
    await listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}})
    await Review.findByIdAndDelete(reviewId);
        req.flash("success", "Review deleted successfully");

    res.redirect(`/listings/${id}`);
}