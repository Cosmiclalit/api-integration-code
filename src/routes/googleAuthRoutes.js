const express = require("express");
const router = express.Router();

const {
  redirectToGoogle,
  googleCallback,
  getGmailMessages,
  getDrivePdfs,
} = require("../controllers/googleAuthController");

router.get("/google", redirectToGoogle);
router.get("/google/callback", googleCallback);
router.get("/gmail", getGmailMessages);
router.get("/drive", getDrivePdfs);

module.exports = router;