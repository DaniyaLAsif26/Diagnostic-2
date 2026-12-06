import { z } from 'zod'

export const codeSchema = z.object({
    code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code from the email'),
})

export const passwordSchema = z.object({
    password: z.string()
        .min(8, 'Password must be at least 8 characters')
        .max(12, 'Password must be 12 characters or less'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
})