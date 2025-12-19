const express = require("express");
const router = express.Router();
//Error Handling
const wrapAsync = require("../utils/wrapAsync.js");
//joi data validation for listings and reviews

//listings database require
const listing = require ("../models/listing.js");
const {validateListing , isLoggedIn, isOwner} = require("../middleware.js");


const listingController = require("../controllers/listings.js");

const multer = require("multer"); 
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });

//Index and Create Route
router
    .route("/")
    .get(wrapAsync(listingController.index))
    .post(validateListing, isLoggedIn, upload.single("newListing[image]"), wrapAsync(listingController.create));
    // .post( upload.single("newListing[image]"), (req, res) => {
    //     res.send(req.file);
    // });
    

router.get("/new", isLoggedIn, listingController.new);

router
    .route("/:id")
    .get(wrapAsync(listingController.show))
    .put(validateListing, isLoggedIn, isOwner, upload.single("newListing[image]"), wrapAsync(listingController.update))
    .delete(isLoggedIn, isOwner, wrapAsync(listingController.delete));

// //Index Route
// router.get("/", wrapAsync(listingController.index));

// //New Route - 
// router.get("/new", isLoggedIn, listingController.new);

// //Show Route
// router.get("/:id", wrapAsync(listingController.show));

// //Create Route 
// router.post("/", validateListing, isLoggedIn, wrapAsync(listingController.create));

//Edit Route
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.edit));

// //Update Route
// router.put("/:id", validateListing, isLoggedIn, isOwner, wrapAsync(listingController.update));

// //Delete Route
// router.delete("/:id", isLoggedIn, isOwner, wrapAsync(listingController.delete));


module.exports = router;