const express = require("express");
const router = express.Router({ mergeParams: true });
//Error Handling
const wrapAsync = require("../utils/wrapAsync.js");
const {validateReview, isLoggedIn, isAuthor} = require("../middleware.js")
const user = require("../models/user.js");
const reviewController = require("../controllers/reviews.js");
const review = require("../models/review.js");


//Reviews post route :- for create a new review
router.post("/", validateReview, isLoggedIn, wrapAsync(reviewController.createReview));

//Review delete route
router.delete("/:reviewId", isLoggedIn, isAuthor, wrapAsync(reviewController.destroyReview));

module.exports = router;