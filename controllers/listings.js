//listings database require
const listing = require ("../models/listing.js");

//index route
module.exports.index = async (req, res) => {
    const allListings = await listing.find({});
    res.render("listings/index.ejs", { allListings});
};
//New Route - 
module.exports.new =  (req, res) => {
    res.render("listings/new.ejs");
}
//Show Route
module.exports.show = async (req, res) => {
    let {id} = req.params;
    const foundListing = await listing.findById(id)
    .populate({path:  "reviews", populate: {path: "author"}})
    .populate("owner");
    if (! foundListing) {
        req.flash("error", "Listing you requested for does not exist");
        return res.redirect("/listings");
    } 
    console.log(foundListing);
    res.render("listings/show.ejs", {foundListing});
}
//Create Route
module.exports.create = async (req, res, next) => {
    // instead of follwing if condition we use joi package for data validation
    // if (! req.body.newListing.description){
    //     throw new ExpressError(400, "Description is missing");
    // }

    // let {title, description, image, price, location, country} = req.body;
    //cloudinary
    let url = req.file.path;
    let filename = req.file.filename;
    // console.log(url, ".." ,filename);
    const NewListing = new listing (req.body.newListing);
    // console.log(req.user);
    NewListing.owner = req.user._id; //this is for authorization of user
    NewListing.image = {url, filename};
    await NewListing.save();
    req.flash("success", "New listing created");
    res.redirect("/listings");
}
//Edit Route
module.exports.edit = async (req, res) => {
    let {id} = req.params;
    const foundListing = await listing.findById(id);
    if (! foundListing) {
        req.flash("error", "Listing you requested for does not exist");
        return res.redirect("/listings");
    } 

    let originalImageurl = foundListing.image.url;
    let originalImageUrl = originalImageurl.replace("/upload", "/upload/h_300,w_250");
    res.render("listings/edit.ejs", {foundListing, originalImageUrl});
}
//Update Route
module.exports.update = async (req, res) => {
    // if(! req.body.newListing) {
    //     throw new ExpressError(400, "Send valid data for listing");
    // }
    let {id} = req.params;
    let Listing = await listing.findByIdAndUpdate(id, {...req.body.newListing});

    if (typeof req.file !== "undefined") {
      let url = req.file.path;
      let filename = req.file.filename;
      Listing.image = {url, filename};
      await Listing.save();
    } 
    req.flash("success", "Listing Updated");
    res.redirect(`/listings/${id}`);
}
//Delete Route
module.exports.delete = async (req, res) => {
    let {id} = req.params;
    let deletedListing = await listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing Deleted Successfully");
    res.redirect("/listings");
}
