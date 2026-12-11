
const bcrypt = require("bcryptjs");

const Organization = require("../models/organization.model");
const ApiError = require("../utils/ApiError");
const { StatusCodes } = require("http-status-codes");

// Organization Registration
const signup = async (organizationData) => {
    const { organizationName, email, phone, password } = organizationData;

    // Check whether organization already exists
    const existingOrganization = await Organization.findOne({ email });

    if (existingOrganization) {
        throw new ApiError(
            StatusCodes.CONFLICT,
            "Organization with this email already exists"
        );
    }

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create organization
    const organization = await Organization.create({
        organizationName,
        email,
        phone,
        password: hashedPassword,
    });

    // Exclude password from returned data
    const organizationObject = organization.toObject();
    delete organizationObject.password;

    return organizationObject;
};

// Organization Login
const login = async (loginData) => {
    const { email, password } = loginData;

    // Retrieve organization along with password
    const organization = await Organization.findOne({ email }).select(
        "+password"
    );

    if (!organization) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Invalid email or password"
        );
    }

    // Compare entered password with stored hash
    const isPasswordValid = await bcrypt.compare(
        password,
        organization.password
    );

    if (!isPasswordValid) {
        throw new ApiError(
            StatusCodes.UNAUTHORIZED,
            "Invalid email or password"
        );
    }

    // Generate JWT token
    const token = jwt.sign(
        { id: organization._id },
        env.jwtSecret,
        { expiresIn: env.jwtExpiresIn }
    );

    // Exclude password before returning organization
    const organizationObject = organization.toObject();
    delete organizationObject.password;

    return {
        organization: organizationObject,
        token,
    };
};

module.exports = {
    signup,
    login,
};
