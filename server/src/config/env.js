const path = require("path");
const dotenv = require("dotenv");
const { z } = require("zod");
const { ENVIRONMENTS } = require("../constants");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const envSchema = z.object({
  NODE_ENV: z
    .enum([
      ENVIRONMENTS.DEVELOPMENT,
      ENVIRONMENTS.PRODUCTION,
      ENVIRONMENTS.TEST,
    ])
    .default(ENVIRONMENTS.DEVELOPMENT),
  PORT: z.coerce
    .number()
    .int()
    .positive("PORT must be a positive integer")
    .default(5000),
  CLIENT_URL: z
    .string({ error: "CLIENT_URL is required" })
    .trim()
    .min(1, "CLIENT_URL is required"),
  MONGODB_URI: z
    .string({ error: "MONGODB_URI is required" })
    .trim()
    .min(1, "MONGODB_URI is required")
    .refine(
      (uri) => uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"),
      "MONGODB_URI must start with mongodb:// or mongodb+srv://"
    ),
  JWT_SECRET: z
    .string({ error: "JWT_SECRET is required" })
    .trim()
    .min(1, "JWT_SECRET is required"),
  JWT_EXPIRES_IN: z
    .string()
    .trim()
    .min(1, "JWT_EXPIRES_IN cannot be empty")
    .default("7d"),
  COOKIE_SECRET: z
    .string({ error: "COOKIE_SECRET is required" })
    .trim()
    .min(1, "COOKIE_SECRET is required"),
  CLOUDINARY_CLOUD_NAME: z.string().trim().optional().default(""),
  CLOUDINARY_API_KEY: z.string().trim().optional().default(""),
  CLOUDINARY_API_SECRET: z.string().trim().optional().default(""),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".") || "ENV"}: ${issue.message}`)
    .join("\n");

  throw new Error(
    `Invalid or missing environment configuration:\n${details}\nCheck your .env file against .env.example.`
  );
}

const data = parsed.data;

const isCloudinaryConfigured = Boolean(
  data.CLOUDINARY_CLOUD_NAME &&
    data.CLOUDINARY_API_KEY &&
    data.CLOUDINARY_API_SECRET
);

const env = Object.freeze({
  nodeEnv: data.NODE_ENV,
  isDevelopment: data.NODE_ENV === ENVIRONMENTS.DEVELOPMENT,
  isProduction: data.NODE_ENV === ENVIRONMENTS.PRODUCTION,
  isTest: data.NODE_ENV === ENVIRONMENTS.TEST,
  port: data.PORT,
  clientUrl: data.CLIENT_URL,
  mongodbUri: data.MONGODB_URI,
  jwt: Object.freeze({
    secret: data.JWT_SECRET,
    expiresIn: data.JWT_EXPIRES_IN,
  }),
  cookieSecret: data.COOKIE_SECRET,
  cloudinary: Object.freeze({
    cloudName: data.CLOUDINARY_CLOUD_NAME,
    apiKey: data.CLOUDINARY_API_KEY,
    apiSecret: data.CLOUDINARY_API_SECRET,
    isConfigured: isCloudinaryConfigured,
  }),
});

module.exports = env;
