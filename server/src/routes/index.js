const express = require("express");
const { StatusCodes } = require("http-status-codes");
const env = require("../config/env");
const ApiResponse = require("../utils/ApiResponse");

const router = express.Router();

router.get("/health", (req, res) => {
  res.status(StatusCodes.OK).json(
    new ApiResponse("EventHub API is running", {
      environment: env.nodeEnv,
    })
  );
});

module.exports = router;
