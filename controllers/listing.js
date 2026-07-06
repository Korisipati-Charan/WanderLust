const Listing = require("../models/listing.js");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;

const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req, res) => {
  const AllListings = await Listing.find({});
  res.render("listings/index", { AllListings });
};

module.exports.new = (req, res) => {
  res.render("listings/new");
};

module.exports.show = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing Not Found!");
    return res.redirect("/listings");
  }

  if(!listing.geometry){
    let response = await geocodingClient
    .forwardGeocode({
      query: `${listing.location},${listing.country}`,
      limit: 1,
    })
    .send();

    listing.geometry = await response.body.features[0].geometry;
    await listing.save();
  }

  console.log(listing);
  res.render("listings/show", { listing });
};

module.exports.create = async (req, res) => {
  let url = req.file.path;
  let filename = req.file.filename;

  let response = await geocodingClient
    .forwardGeocode({
      query: `${req.body.listing.location}, ${req.body.listing.country}`,
      limit: 1,
    })
    .send();


  let newListing = new Listing(req.body.listing);
  newListing.geometry = response.body.features[0].geometry;
  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  let savedListing = await newListing.save();
  console.log(savedListing);

  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};

module.exports.edit = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_300,w_250");
  res.render("listings/edit", { listing, originalImageUrl });
};

module.exports.update = async (req, res) => {
  let { id } = req.params;

  let updatedListing = await Listing.findByIdAndUpdate(id, req.body.listing);

  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;

    updatedListing.image = { url, filename };
    await updatedListing.save();
  }

  if (!updatedListing) {
    req.flash("error", "Listing Not Found!");
    return res.redirect(`/listings/${id}`);
  }

  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.delete = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);

  req.flash("success", "Listing deleted!");
  res.redirect("/listings");
};
