// require('dotenv').config();
// console.log(process.env.secret);
if (process.env.NODE_ENV != "production") {
    require("dotenv").config();
} 

//Step 1: Import the required modules
const express = require ("express");
const app = express();
const mongoose = require ("mongoose");
const methodOverride = require("method-override");
const ExpressError = require("./utils/ExpressError.js");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const ejsMate = require("ejs-mate");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");


const listing = require ("./models/listing.js");



app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));
app.engine('ejs', ejsMate);

// Step 3: Connect to the MongoDB database
// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust"; //store on local database
const dbUrl = process.env.ATLASDB_URL; //store on atlas database
async function main() {
    await mongoose.connect(dbUrl);
} 
 
main().then( () => {
    console.log("Connected to DB");
}).catch( (err) => {
    console.log(err);
});
//mongo session connect-mongo
const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET
    },
    touchAfter: 24 * 3600, //don't update session in db more than once every 24 hours
});

store.on("error", () => {
    console.log("ERROR in MONGO SESSION STORE", err);
});

const sessionOptions = {
    store: store,
    secret: "mysupersecretcode",
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    }
}

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.errorMsg = req.flash("error");
    res.locals.curUser = req.user; //stores current user information
    next();
}); 


//Express router for organize bloated files
//for listings routes
const listingRouter = require("./routes/listing.js");
app.use("/listings", listingRouter) ;
//for reviews routes
const reviewRouter = require("./routes/review.js");
app.use("/listings/:id/reviews", reviewRouter);
//for user login and signup routes
const userRouter = require("./routes/user.js");
app.use("/", userRouter); 


// app.get("/", (req, res) => {
//     res.send("Hi, I am root");
// });

//search for destination
app.get("/searchdestinations", async(req, res) => {
    try {
        const {search} = req.query;
        // if (!search) {
        //     req.flash("error", "Not Available");
        //     return res.redirect("/listings");
        // }

        const regex = new RegExp(search, "i");
        const listings = await listing.find({$or: [
            {location: regex},
            {country: regex}
        ]
    });

        if (listings.length === 0) {
            req.flash("error", `${search} is not available for now`);
            return res.redirect("/listings");
        }

        res.render("listings/searchdestinations", {listings, search});

    } catch (e) {
        console.log("Search error", e);
        res.redirect("/listings");
    }
})

////Fake demo user created for testing 
// app.get("/demouser", async(req, res) => {
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "delta-student"  
//     });

//     let registerUser = await User.register(fakeUser, "abc@123");
//     res.send(registerUser);
// }); 

//Step 6: Create a route to get all listings for testing
// app.get("/testlisting", async (req, res) => {
//     let sampleListing = new listing ({
//         title: "my new villa",
//         description: "A beautiful villa with a sea view",
//         price: 1200,
//         location: "Calangute, Goa",
//         Country: "India",
//     });

//     await sampleListing.save();
//     console.log("Sample was saved");
//     res.send("Sucessful testing");
// });

// Error message for all routes i.e /.*/
app.all(/.*/ , (req, res, next) => {
    next(new ExpressError(404, "Page not found"));
});


//middleware
app.use((err, req, res, next) => {
    let {statuscode = 500, message = "something went wrong"} = err;
    // res.status(statuscode).send(message);
    res.status(statuscode).render("error.ejs", {message});
    // res.send("Something went wrong!");
});


//Step 2: Check if the server is running
app.listen (8080, () => {
    console.log("Server is listening on port 8080");
});