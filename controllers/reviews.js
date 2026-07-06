const Listing = require("../models/listing.js");
const Review = require("../models/review.js");

module.exports.post = async(req,res,next) =>{
  const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).send("Listing not found");
    }

    const newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    console.log(newReview);
    await newReview.save();

    listing.reviews.push(newReview._id);
    await listing.save();

    req.flash("success","New Review Created!");

    console.log("Review successfully added");
    res.redirect(`/listings/${listing._id}`);
};

module.exports.delete = async(req,res,next) =>{
  let { id,reviewId } = req.params;
  await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
  await Review.findByIdAndDelete(reviewId);
  req.flash("success","Review deleted!");
  res.redirect(`/listings/${id}`);
};