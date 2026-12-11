const asyncHandler = require("../middlewares/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");
const authService = require("../services/auth.service");
const { StatusCodes } = require("http-status-codes");

// @desc    Register a new organization
// @route   POST /api/v1/auth/signup
// @access  Public
const handleSignup = asyncHandler(async (req, res) => {
    const organization = await authService.signup(req.body);
    res.status(StatusCodes.CREATED).json(
        new ApiResponse("Organization registered successfully", {
            organization,
        }),
    );
});

// @desc    Login organization
// @route   POST /api/v1/auth/login
// @access  Public
const handleLogin = asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);

    res.cookie("token", result.token, {
        httpOnly: true,
        secure: env.isProduction,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(StatusCodes.OK).json(
        new ApiResponse("Organization logged in successfully", {
            organization: result.organization,
            token: result.token,
        })
    )
})

module.exports = {
    handleSignup,
    handleLogin,
}