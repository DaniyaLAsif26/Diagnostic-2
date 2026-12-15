import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { prisma } from "../database/db-connection.js";
import { env } from "../config/env.js";

import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'

import { hashToken } from '../utils/otp.js'
import { sessionExpiry, createAccessToken, createRefreshToken, setAuthCookies, clearAuthCookies } from '../utils/tokens.js'
import { requireAuth } from '../middlewares/auth.js'

const router = Router()

const DUMMY_HASH = bcrypt.hashSync('dummy-password', 12)

const publicUser = { id: true, email: true, name: true, role: true }

const sessionExpired = () => new ApiError(401, 'Your session has expired. Please log in again')

router.route('/login').post(asyncHandler(async (req, res) => {

    const { email, password, rememberMe } = req.body ?? {}

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
        throw new ApiError(400, "Email and password are required")
    }

    const user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
        select: { id: true, email: true, name: true, role: true, password: true }
    })

    const passwordMatches = await bcrypt.compare(password, user?.password ?? DUMMY_HASH)

    if (!user || !passwordMatches) {
        throw new ApiError(401, "Incorrect email or password")
    }

    const remember = rememberMe === true
    const expiresAt = sessionExpiry(remember)
    const accessToken = createAccessToken(user)
    const refreshToken = createRefreshToken(user.id, remember, expiresAt)

    await prisma.user.update({
        where: { id: user.id },
        data: { refreshTokenHash: hashToken(refreshToken), refreshTokenExpiresAt: expiresAt },
    })

    setAuthCookies(res, { accessToken, refreshToken, remember, expiresAt })

    const { password: _, ...safeUser } = user

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                { user: safeUser },
                "User logged in"
            )
        )
}));

router.route('/refresh').post(asyncHandler(async (req, res) => {

    const token = req.cookies?.refresh_token

    let payload
    try {
        payload = jwt.verify(token, env.REFRESH_TOKEN_SECRET)
    }
    catch {
        clearAuthCookies(res)
        throw sessionExpired()
    }

    const user = await prisma.user.findUnique({
        where: { id: Number(payload.userId) },
        select: { id: true, role: true, refreshTokenExpiresAt: true },
    })

    if (!user?.refreshTokenExpiresAt || user.refreshTokenExpiresAt < new Date()) {
        clearAuthCookies(res)
        throw sessionExpired()
    }

    const expiresAt = user.refreshTokenExpiresAt
    const remember = payload.remember === true

    const accessToken = createAccessToken(user)
    const refreshToken = createRefreshToken(user.id, remember, expiresAt)

    const rotated = await prisma.user.updateMany({
        where: { id: user.id, refreshTokenHash: hashToken(token) },
        data: { refreshTokenHash: hashToken(refreshToken) },
    })

    if (rotated.count === 0) throw sessionExpired()

    setAuthCookies(res, { accessToken, refreshToken, remember, expiresAt })

    return res.status(200).json(new ApiResponse(200, {}, 'Session refreshed'))

}))

router.route('/logout').post(asyncHandler(async (req, res) => {

    const token = req.cookies?.refresh_token

    if (token) {
        await prisma.user.updateMany({
            where: { refreshTokenHash: hashToken(token) },
            data: { refreshTokenHash: null, refreshTokenExpiresAt: null },
        })
    }

    clearAuthCookies(res)

    return res.status(200).json(new ApiResponse(200, {}, 'Logged out'))
}))

router.route('/me').get(requireAuth, asyncHandler(async (req, res) => {

    const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: publicUser })
    if (!user) throw new ApiError(401, 'Please log in')

    return res.status(200).json(new ApiResponse(200, { user }, 'Current user'))
}))


export default router;