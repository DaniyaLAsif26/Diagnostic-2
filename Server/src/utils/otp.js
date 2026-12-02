import crypto from 'node:crypto'
import { env } from '../config/env.js'

export const generateCode = () => crypto.randomInt(0, 1_000_000).toString().padStart(6, '0')

export const hashCode = (email, code) =>
    crypto.createHmac('sha256', env.OTP_SECRET).update(`${email}:${code}`).digest('hex')

export const generateToken = () =>
    crypto.randomBytes(32).toString('base64url')

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')

export const safeEqual = (a, b) => {
    const x = Buffer.from(a)
    const y = Buffer.from(b)
    return x.length === y.length && crypto.timingSafeEqual(x, y)
}