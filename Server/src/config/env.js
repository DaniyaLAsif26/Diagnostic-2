import "dotenv/config";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing from the .env file.");
}

if (!process.env.OTP_SECRET) {
    throw new Error("OTP_SECRET is missing from the .env file.");
}

if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
    throw new Error("ACCESS_TOKEN_SECRET or REFRESH_TOKEN_SECRET is missing from the .env file.");
}

export const env = {

    CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",

    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: Number(process.env.PORT) || 5000,
    DATABASE_URL: process.env.DATABASE_URL,
    DATABASE_POOL_MAX: Number(process.env.DATABASE_POOL_MAX) || 10,
    DATABASE_IDLE_TIMEOUT_MS: Number(process.env.DATABASE_IDLE_TIMEOUT_MS) || 30000,
    databaseSsl: process.env.DATABASE_SSL === "true",

    OTP_SECRET: process.env.OTP_SECRET,
    ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,

    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    MAIL_FROM: process.env.MAIL_FROM || process.env.SMTP_USER,
};