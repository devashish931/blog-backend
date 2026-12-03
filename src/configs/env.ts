import dotenv from "dotenv";
dotenv.config();

const PORT = process.env.PORT || 3000;
const DB_CONNECTION_STRING = process.env.DB_CONNECTION_STRING || "";
const DB_NAME = process.env.DB_NAME || "testBlogsDB";
const JWT_SECRET = process.env.JWT_SECRET || "";
const REDIS_PASSWORD = process.env.REDIS_PASSWORD || "";
const REDIS_USERNAME = process.env.REDIS_USERNAME || "";
const REDIS_HOST = process.env.REDIS_HOST || "";
const REDIS_PORT = (process.env.REDIS_PORT || 17185) as number;
const MAIL_HOST = process.env.MAIL_HOST || "";
const MAIL_USER = process.env.MAIL_USER || "";
const MAIL_PASS = process.env.MAIL_PASS || "";
const MAIL_PORT = process.env.MAIL_PORT || 465;
const NODE_ENV = process.env.NODE_ENV || "production";
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || "1h";
const APP_URL = process.env.APP_URL || "http://localhost:3000";
const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || "";
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || "";
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || "";
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "http://127.0.0.1:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const COOKIE_DOMAIN = process.env.COOKIE_DOMAIN || "";

export const AppConfigs = {
  PORT,
  DB_CONNECTION_STRING,
  DB_NAME,
  JWT_SECRET,
  REDIS_PASSWORD,
  REDIS_USERNAME,
  REDIS_HOST,
  REDIS_PORT,
  MAIL_HOST,
  MAIL_USER,
  MAIL_PASS,
  MAIL_PORT,
  NODE_ENV,
  JWT_EXPIRATION,
  APP_URL,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  ALLOWED_ORIGINS,
  COOKIE_DOMAIN,
};
