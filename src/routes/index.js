const express = require("express");
const router = express.Router();

const googleRoutes = require("./googleAuthRoutes");

router.use("/auth", googleRoutes);

module.exports = router;