import { z } from 'zod'

const isValidDob = (value) => {
    const dob = new Date(`${value}T00:00:00Z`)
    if (Number.isNaN(dob.getTime()) || dob.toISOString().slice(0, 10) !== value) return false

    const today = new Date()
    return dob <= today && dob.getUTCFullYear() >= today.getUTCFullYear() - 120
}

export const profileSchema = z.object({
    name: z.string().trim()
        .regex(/^[A-Za-z][A-Za-z .'-]{1,49}$/, 'Please enter your full name'),

    phone: z.string().trim()
        .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),

    dob: z.string()
        .min(1, 'Enter your date of birth')
        .refine(isValidDob, 'Enter a valid date of birth'),

    addressLine1: z.string().trim()
        .min(5, 'Enter your house and street address')
        .max(150, 'Address is too long'),

    addressLine2: z.string().trim()
        .max(150, 'Address line 2 is too long'),

    pincode: z.string().trim()
        .regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit pincode'),
})