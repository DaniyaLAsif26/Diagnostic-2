import { Router } from "express";

import { prisma } from "../database/db-connection.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateCode, hashCode } from "../utils/otp.js";
import { sendSignupCode } from "../utils/mailer.js";

const router = Router()

const CODE_LIFETIME = 10 * 60 * 1000
const RESEND_WAIT = 60 * 1000

router.route('/request-code').post(asyncHandler(async (req, res) => {
    const email = String(req.body.email ?? '').trim().toLowerCase()

    if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 60) {
        throw new ApiError(400, "Please enter a valid email")
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (user) throw new ApiError(409, "Account already exists, please login")

    const pending = await prisma.emailVerification.findUnique({ where: { email } })
    if (pending && Date.now() - pending.lastSentAt.getTime() < RESEND_WAIT) {
        throw new ApiError(429, "Please wait a minute before requesting another code")
    }

    const code = generateCode()
    await sendSignupCode(email, code)

    // Saved after sending, so a failed email doesn't start the resend wait
    const verification = {
        codeHash: hashCode(email, code),
        attempts: 0,
        expiresAt: new Date(Date.now() + CODE_LIFETIME),
        lastSentAt: new Date(),
        tokenHash: null,
        tokenExpiresAt: null
    }
    await prisma.emailVerification.upsert({
        where: { email },
        update: verification,
        create: { email, ...verification }
    })

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Verification code sent"))
}))

export default router;
