import crypto from 'node:crypto'
import { env } from '../config/env.js'

// Makes a random 6-digit code for the signup email.
export const generateCode = () => crypto.randomInt(0, 1_000_000).toString().padStart(6, '0')

// Hashes the code before saving it in the database.
export const hashCode = (email, code) =>
    crypto.createHmac('sha256', env.OTP_SECRET).update(`${email}:${code}`).digest('hex')

// Used after the email is verified, to allow setting the password
export const generateToken = () =>
    crypto.randomBytes(32).toString('base64url')

// Hashes a token (signup or refresh) before saving it in the database.
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

// Compares two strings in constant time
export const safeEqual = (a, b) => {
    const x = Buffer.from(a)
    const y = Buffer.from(b)
    return x.length === y.length && crypto.timingSafeEqual(x, y)
}