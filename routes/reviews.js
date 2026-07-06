const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const { listingSchema,reviewSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const { isLoggedIn, validateReview, isReviewAuthor } = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");

//review
//post route
router.post("/",isLoggedIn,validateReview, wrapAsync(reviewController.post));

//delete route
router.delete("/:reviewId/",isReviewAuthor, wrapAsync(reviewController.delete));

module.exports = router;