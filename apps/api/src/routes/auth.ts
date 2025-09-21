import express from 'express'
import { register, login, logout, refreshToken, forgotPassword, resetPassword, verifyEmail } from '@/controllers/authController'
import { authenticateToken } from '@/middleware/auth'

const router = express.Router()

// Public routes
router.post('/register', register)
router.post('/login', login)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)
router.post('/verify-email', verifyEmail)

// Protected routes
router.post('/logout', authenticateToken, logout)
router.post('/refresh', refreshToken)

export { router as authRoutes }

