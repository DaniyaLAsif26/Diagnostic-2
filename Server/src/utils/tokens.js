import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

const ACCESS_TTL_MS = 15 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

export const sessionExpiry =(remember) => new Date(Date.now() + (remember ? 7 : 1) * DAY_MS)

export const createAccessToken = (user) =>
    jwt.sign(
        {
            role: user.role,
            userId: user.id
        },
        env.ACCESS_TOKEN_SECRET,
        {

            expiresIn: ACCESS_TTL_MS / 1000
        }
    )

export const createRefreshToken = (userId, remember, expiresAt) =>
    jwt.sign(
        { userId, remember },
        env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: Math.floor((expiresAt - Date.now()) / 1000),
            jwtid: crypto.randomUUID(),
        }
    )

const baseCookie = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax'
}

const accessCookie = { ...baseCookie, path: '/' }
const refreshCookie = { ...baseCookie, path: '/api/auth' }

export const setAuthCookies = (res, { accessToken, refreshToken, remember, expiresAt }) => {

    res.cookie('access_token', accessToken, { ...accessCookie, maxAge: ACCESS_TTL_MS })

    res.cookie('refresh_token', refreshToken, { ...refreshCookie, ...(remember && { expires: expiresAt }) })
}

export const clearAuthCookies = (res) => {
    res.clearCookie('access_token', accessCookie)
    res.clearCookie('refresh_token', refreshCookie)
}