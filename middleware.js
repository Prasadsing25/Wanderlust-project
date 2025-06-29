const listing = require ("./models/listing.js");
const ExpressError = require("./utils/ExpressError.js")
//joi data validation for listings and reviews
const {listingSchema, reviewSchema} = require("./schema.js");
const Review = require ("./models/review.js");

module.exports.isLoggedIn = (req, res, next) => {
    // console.log(req.path, "..", req.originalUrl);
    if(!req.isAuthenticated() ) {
        //redirect url save
        req.session.redirectUrl = req.originalUrl;
        req.flash("error", "You must be logged in to create a listing!");
        return res.redirect("/login");
    }
    next();
}

module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}


// for authorization -> before update a listing verify user
module.exports.isOwner = async (req, res, next) => {
    let {id} = req.params;
    let Listing = await listing.findById(id);
    if (!Listing.owner._id.equals(res.locals.curUser._id)) {
        req.flash("error", "You are not the owner of this listings");
        return res.redirect(`/listings/${id}`);
    }

    next()
} 


module.exports.validateListing = async (req, res, next) => {
     let {error} = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    } 
}


//Validation for Review (middleware)
module.exports.validateReview = (req, res, next) => {
    let {error} = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    } 
}

//verify author for review authorization
module.exports.isAuthor = async (req, res, next) => {
    let {id, reviewId} = req.params;
    let review = await Review.findById(reviewId);
    if (!review.author.equals(res.locals.curUser._id)) {
        req.flash("error", "You are not the author of this review");
        return res.redirect(`/listings/${id}`);
    }

    next()
} 