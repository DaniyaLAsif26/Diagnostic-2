import { Router } from "express";

import { prisma } from "../database/db-connection.js";
import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { publicUser } from '../utils/publicUser.js'
import { requireAuth } from '../middlewares/auth.js'

const router = Router()

const NAME_RE = /^[A-Za-z][A-Za-z .'-]{1,49}$/
const PHONE_RE = /^[6-9]\d{9}$/
const PINCODE_RE = /^[1-9]\d{5}$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const text = (value) => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''

const readDob = (value) => {
    const dobText = text(value)
    const dob = new Date(`${dobText}T00:00:00Z`)

    const valid = DATE_RE.test(dobText)
        && !Number.isNaN(dob.getTime())
        && dob.toISOString().slice(0, 10) === dobText

    const today = new Date()
    const oldest = new Date(Date.UTC(today.getUTCFullYear() - 120, today.getUTCMonth(), today.getUTCDate()))

    if (!valid || dob > today || dob < oldest) {
        throw new ApiError(400, 'Please enter a valid date of birth')
    }

    return dob
}

const readProfile = (body = {}) => {
    const name = text(body.name)
    const phone = text(body.phone)
    const addressLine1 = text(body.addressLine1)
    const addressLine2 = text(body.addressLine2)
    const pincode = text(body.pincode)

    if (!NAME_RE.test(name)) throw new ApiError(400, 'Please enter your full name')
    if (!PHONE_RE.test(phone)) throw new ApiError(400, 'Please enter a valid 10-digit mobile number')

    const dob = readDob(body.dob)

    if (addressLine1.length < 5 || addressLine1.length > 150) {
        throw new ApiError(400, 'Please enter your house and street address')
    }
    if (addressLine2.length > 150) throw new ApiError(400, 'Address line 2 is too long')
    if (!PINCODE_RE.test(pincode)) throw new ApiError(400, 'Please enter a valid 6-digit pincode')

    return { name, phone, dob, addressLine1, addressLine2: addressLine2 || null, pincode }
}

router.route('/me/profile').put(requireAuth, asyncHandler(async (req, res) => {

    const data = readProfile(req.body)

    try {
        const user = await prisma.user.update({
            where: { id: req.user.id },
            data,
            select: publicUser,
        })

        return res
            .status(200)
            .json(new ApiResponse(200, { user }, 'Profile saved'))
    }
    catch (err) {
        if (err.code === 'P2002') {
            throw new ApiError(409, 'This mobile number is already linked to another account')
        }
        throw err
    }
}))

export default router;