import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from '../utils/ApiError.js'

export const requireAuth = (req, res, next) => {
    try {
        const payload = jwt.verify(
            req.cookies?.access_token,
            env.ACCESS_TOKEN_SECRET)

        req.user = { id: Number(payload.userId), role: payload.role }

        next()
    }
    catch {
        next(
            new ApiError(
                401,
                'Please login'
            )
        )
    }
}

export const requireAdmin = (req, res, next) =>
    next(req.user?.role === 'ADMIN' ? undefined : new ApiError(403, 'Not allowed'))