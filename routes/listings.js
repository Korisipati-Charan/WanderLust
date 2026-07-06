const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const { listingSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const { isLoggedIn,isOwner,validateListing } = require("../middleware.js");
const listingController = require("../controllers/listing.js");
const { storage } = require("../cloudConfig.js");
const multer  = require('multer');
const upload = multer({ storage:storage });

// ✅ Index  && ✅ Create
router.route("/")
  .get( wrapAsync(listingController.index))
  .post( upload.single('listing[image]'), validateListing, isLoggedIn, wrapAsync(listingController.create));

// ✅ New
router.get("/new", isLoggedIn, listingController.new);

// ✅ Show ,✅ Update && ✅ Delete
router.route("/:id")
  .get( wrapAsync(listingController.show))
  .put( upload.single('listing[image]'), validateListing, isLoggedIn, isOwner, wrapAsync(listingController.update))
  .delete( isLoggedIn, wrapAsync(listingController.delete));


// ✅ Edit
router.get("/:id/edit", isLoggedIn, wrapAsync(listingController.edit));

module.exports = router;
