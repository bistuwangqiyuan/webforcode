import express from 'express'
import { 
  generateCode,
  reviewCode,
  optimizeCode,
  generateTests,
  debugCode,
  explainCode,
  refactorCode,
  getCodeSuggestions
} from '@/controllers/codeController'
import { authenticateToken } from '@/middleware/auth'

const router = express.Router()

// All routes require authentication
router.use(authenticateToken)

// AI-powered code operations
router.post('/generate', generateCode)
router.post('/review', reviewCode)
router.post('/optimize', optimizeCode)
router.post('/tests', generateTests)
router.post('/debug', debugCode)
router.post('/explain', explainCode)
router.post('/refactor', refactorCode)
router.post('/suggestions', getCodeSuggestions)

export { router as codeRoutes }

