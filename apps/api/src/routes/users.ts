import express from 'express'
import { 
  getProfile, 
  updateProfile, 
  deleteAccount, 
  getUserProjects,
  getUserActivity,
  enableTwoFactor,
  disableTwoFactor,
  verifyTwoFactor
} from '@/controllers/userController'
import { authenticateToken } from '@/middleware/auth'

const router = express.Router()

// All routes require authentication
router.use(authenticateToken)

router.get('/profile', getProfile)
router.put('/profile', updateProfile)
router.delete('/account', deleteAccount)
router.get('/projects', getUserProjects)
router.get('/activity', getUserActivity)
router.post('/two-factor/enable', enableTwoFactor)
router.post('/two-factor/disable', disableTwoFactor)
router.post('/two-factor/verify', verifyTwoFactor)

export { router as userRoutes }

