import express from 'express';
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { rateLimit } from 'express-rate-limit'

import { prisma } from "./src/database/db-connection.js"
import { env } from "./src/config/env.js";

const app = express();

app.use(express.json())
app.use(cookieParser())

app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true,
}))

app.get('/api/health', (_, res) => {
    res.status(200).json({
        success: true,
        status: 'ok'
    })
})

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Please try again later.' },
})

import loginRoute from './src/routes/login.js'
import testsRoute from './src/routes/tests.js'
import packageRoute from './src/routes/packages.js'
import searchRoute from './src/routes/search.js'
import authRoute from './src/routes/auth.js'
import userRoute from './src/routes/user.js'
// import fabricRoute from './src/routes/fabric.js' // Fabric is for testing/future use only - disabled for now

// Limit only the routes that can be guessed or that send email
app.use(['/api/auth/login', '/api/auth/signup'], authLimiter)

app.use('/api/users', userRoute)
app.use('/api/auth', loginRoute)
app.use('/api/auth', authRoute)
app.use('/api/tests', testsRoute)
app.use('/api/packages', packageRoute)
app.use('/api/search', searchRoute)
// app.use('/api/fabric', fabricRoute)


app.use((err, req, res, next) => {
    let statusCode = err.statusCode || 500
    let message = err.message || "Something went wrong"

    if (err.code === 'P2025') {
        statusCode = 404
        message = "Record not found"
    }
    else if (err.code === 'P2002') {
        statusCode = 409
        message = "A record with this value already exists"
    }

    if (statusCode === 500) console.error(err)

    res.status(statusCode).json({
        success: false,
        message: statusCode === 500 ? "Something went wrong" : message,
        errors: err.errors || []
    })
})

async function start() {
    await prisma.$connect();
    console.log("Database connected successfully");

    app.listen(env.PORT, () => {
        console.log(`Server listening on port ${env.PORT}`);
    });
}

start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});