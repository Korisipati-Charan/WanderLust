require("dotenv").config({ path: ".env" });

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;

const geocodingClient = mbxGeocoding({ accessToken: mapToken });

const db_URL = process.env.ATLASDB_URL;

main()
  .then((res) => {
    console.log("connected to DB");
    initDB();
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(db_URL);
}

const initDB = async () => {
  await Listing.deleteMany({});
  await User.deleteMany({});

  const newUser = new User({
    email: "charan09032006@gmail.com",
    username: "charan",
  });

  const registeredUser = await User.register(newUser, "charan");

  initData.data = initData.data.map((obj) => ({
    ...obj,
    owner: registeredUser._id,
  }));

  for (let obj of initData.data) {
    if (!obj.geometry) {
      let response = await geocodingClient
        .forwardGeocode({
          query: `${obj.location},${obj.country}`,
          limit: 1,
        })
        .send();

      obj.geometry = response.body.features[0].geometry;
    }
  }
  await Listing.insertMany(initData.data);

  const Allistings = await Listing.find().populate("owner");
  console.log(Allistings);
  console.log("data is initialized");
};

