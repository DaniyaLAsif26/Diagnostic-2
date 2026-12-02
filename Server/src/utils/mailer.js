import nodemailer from 'nodemailer'
import { env } from '../config/env.js'
import { ApiError } from './ApiError.js'

const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
})

const sendMail = async (options) => {
    try {
        await transporter.sendMail({ from: env.MAIL_FROM, ...options })
    }
    catch (err) {
        console.error('Email failed:', err)
        throw new ApiError(502, "We couldn't send the email. Please try again in a moment.")
    }
}

export const sendSignupCode = (to, code) => sendMail({
    to,
    subject: `${code} is your verification code`,
    text: `Your Vision Diagnostic Centre verification code is ${code}. It expires in 10 minutes.\n\nIf you didn't request this, you can ignore this email.`,
    html: `
        <p>Your Vision Diagnostic Centre verification code is:</p>
        <p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p>
        <p>It expires in 10 minutes.</p>
        <p style="color:#64748b">If you didn't request this, you can ignore this email.</p>`,
})
