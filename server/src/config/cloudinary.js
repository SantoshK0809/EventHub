const { v2: cloudinary } = require("cloudinary");
const env = require("./env");

if (env.cloudinary.isConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
} else if (!env.isTest) {
  console.warn(
    "[Cloudinary] Credentials not provided. Cloudinary is running unconfigured for local development."
  );
}

module.exports = cloudinary;
