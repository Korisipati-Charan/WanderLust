const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const User = require("../models/user.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/user.js");

// ✅ Signup form
router.get("/signup", userController.signupForm);

// ✅ Signup logic
router.post("/signup", wrapAsync(userController.signupLogic));

// ✅ Login form && ✅ Login logic
router.route("/login")
  .get( userController.LoginForm)
  .post( saveRedirectUrl,
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: "Invalid username or password",
  }),
  userController.LoginLogic
);

// ✅ Logout
router.get("/logout", userController.Logout);

module.exports = router;