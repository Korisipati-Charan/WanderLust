if(process.env.NODE_ENV!="production"){
  require('dotenv').config();
}
console.log(process.env.KEY);

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema,reviewSchema } = require("./schema.js");
const Review = require("./models/review.js");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const { MongoStore } = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const db_URL = process.env.ATLASDB_URL;

const Store = MongoStore.create({
    mongoUrl: db_URL,
    crypto: {
      secret: "mysupersecretstring",
    },
    touchAfter: 24 * 60 * 60,
  });

Store.on("error", ()=>{
  console.log("ERROR in MONGO SESSION STORE ", err);
});

const sessionOptions = {
  Store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    },
};

app.use(cookieParser());
app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

const listingsRouter = require("./routes/listings.js");
const reviewsRouter = require("./routes/reviews.js");
const userRouter = require("./routes/user.js");

const port = 8000;

main()
  .then((res) => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(db_URL);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

app.use("/listings",listingsRouter);
app.use("/listings/:id/reviews",reviewsRouter);
app.use("/",userRouter);

app.all(/.*/,(req,res,next) =>{
  res.redirect("/listings");
});

app.use((err,req,res,next) =>{
  let { statusCode="500",message="Something went Wrong!",stack="Some error" } = err;
  console.log("404 for:", req.originalUrl);
  console.log("statusCode= ",statusCode," message= ",message);
  if(req.user==undefined || req.user==null){
    return res.redirect("/listings");
  }else if(req.user=="charan"){
    return res.render("listings/error",{ err });
  }else{
    return res.redirect("/listings");
  }
});

app.listen(port, (req, res) => {
  console.log(`Our app is listening on the port ${port}`);
});

