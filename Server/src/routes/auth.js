import { Router } from "express";
import bcrypt from 'bcryptjs'

import { prisma } from '../database/db-connection.js'
import { env } from "../config/env.js";
import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'

import { generateCode, hashCode, generateToken, hashToken, safeEqual } from '../utils/otp.js'
import { sendSignupCode } from '../utils/mailer.js'

const router = Router()

const CODE_TTL_MS = 10 * 60 * 1000
const RESEND_AFTER_MS = 60 * 1000
const MAX_ATTEMPTS = 5
const TOKEN_TTL_MS = 15 * 60 * 1000

const SIGNUP_COOKIE = 'signup_token'

const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth/signup',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const readEmail = (value) => {
    const email = typeof value === 'string' ? value.trim().toLowerCase() : ''
    if (!EMAIL_RE.test(email) || email.length > 60) {
        throw new ApiError(400, 'Please enter a valid email')
    }
    return email
}

router.route('/signup/start').post(asyncHandler(async (req, res) => {

    const email = readEmail(req.body.email)

    const user = await prisma.user.findUnique({
        where: { email },
        select: { id: true }
    })

    if (user) throw new ApiError(
        409,
        'Account already exists, please login'
    )

    const pending = await prisma.emailVerification.findUnique({
        where: { email }
    })

    const waitMs = pending ? pending.lastSentAt.getTime() + RESEND_AFTER_MS - Date.now() : 0

    if (waitMs > 0) {
        throw new ApiError(
            429,
            `Please wait ${Math.ceil(waitMs / 1000)}s before requesting a new code`
        )
    }

    const code = generateCode()
    await sendSignupCode(email, code)

    const now = new Date()

    const verification = {
        codeHash: hashCode(email, code),
        attempts: 0,
        expiresAt: new Date(now.getTime() + CODE_TTL_MS),
        lastSentAt: now,
        tokenHash: null,
        tokenExpiresAt: null
    }

    await prisma.emailVerification.upsert({
        where: { email },
        update: verification,
        create: { email, ...verification },
    })

    return res
        .status(200)
        .json(new ApiResponse(
            200,
            { resendIn: RESEND_AFTER_MS / 1000, expiresIn: CODE_TTL_MS / 1000 },
            'Verification code sent'
        ))

}))

router.route('/signup/verify').post(asyncHandler(async (req, res) => {

    const email = readEmail(req.body.email)
    const code = String(req.body.code ?? '').trim()

    if (!/^\d{6}$/.test(code)) {
        throw new ApiError(400, 'Enter the 6-digit code from the email')
    }

    const record = await prisma.emailVerification.findUnique({
        where: { email }
    })

    if (!record || record.expiresAt < new Date()) {
        throw new ApiError(400, 'This code has expired. Please request a new one')
    }

    const counted = await prisma.emailVerification.updateMany({
        where: { email, attempts: { lt: MAX_ATTEMPTS } },
        data: { attempts: { increment: 1 } }
    })

    if (counted.count === 0) {
        throw new ApiError(
            429,
            'Too many attempts. Please request a new code'
        )
    }

    if (!safeEqual(hashCode(email, code), record.codeHash)) {
        const left = MAX_ATTEMPTS - record.attempts - 1
        throw new ApiError(400, left > 0
            ? `Incorrect code. ${left} attempt${left === 1 ? '' : 's'} left`
            : 'Too many attempts. Please request a new code')
    }

    const token = generateToken()

    await prisma.emailVerification.update({
        where: { email },
        data: {
            expiresAt: new Date(),
            tokenHash: hashToken(token),
            tokenExpiresAt: new Date(Date.now() + TOKEN_TTL_MS)
        }
    })

    res.cookie(SIGNUP_COOKIE, token, { ...cookieOptions, maxAge: TOKEN_TTL_MS })

    return res
        .status(200)
        .json(new ApiResponse(200, {}, 'Email verified'))
}))

router.route('/signup/complete').post(asyncHandler(async (req, res) => {

    const token = req.cookies?.[SIGNUP_COOKIE]

    const record = token
        ? await prisma.emailVerification.findUnique({ where: { tokenHash: hashToken(token) } })
        : null

    if (!record || record.tokenExpiresAt < new Date()) {
        res.clearCookie(SIGNUP_COOKIE, cookieOptions)
        throw new ApiError(401, 'Your verification has expired. Please start again')
    }

    const { password } = req.body

    // bcrypt only reads the first 72 bytes, so the limit is measured in bytes, not characters
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
        throw new ApiError(400, 'Password must be 8 to 72 characters')
    }

    const user = await prisma.user.findUnique({ where: { email: record.email }, select: { id: true } })

    if (user) throw new ApiError(409, 'Account already exists, please login')

    const passwordHash = await bcrypt.hash(password, 12)

    await prisma.$transaction([
        prisma.user.create({ data: { email: record.email, password: passwordHash } }),
        prisma.emailVerification.delete({ where: { email: record.email } }),
    ])

    res.clearCookie(SIGNUP_COOKIE, cookieOptions)

    return res
        .status(201)
        .json(new ApiResponse(201, { email: record.email }, 'Account created'))
}))

export default router