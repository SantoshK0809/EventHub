const express = require("express");

const validateRequest = require("../middlewares/validateRequest");
const {
    signupSchema,
    loginSchema,
} = require("../validators/auth.validator");

const router = express.Router();

router.post("/signup", validateRequest(signupSchema), (req, res) => {
    res.status(201).json({
        success: true,
        message: "Signup validation passed",
    });
});

router.post("/login", validateRequest(loginSchema), (req, res) => {
    res.status(200).json({
        success: true,
        message: "Login validation passed",
    });
});

module.exports = router;
