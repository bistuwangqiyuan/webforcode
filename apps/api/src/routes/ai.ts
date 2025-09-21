import express from 'express'
import { 
  chatWithAI,
  generateDocumentation,
  analyzeCode,
  suggestImprovements,
  translateCode,
  generateREADME,
  getAIUsageStats
} from '@/controllers/aiController'
import { authenticateToken } from '@/middleware/auth'

const router = express.Router()

// All routes require authentication
router.use(authenticateToken)

// AI operations
router.post('/chat', chatWithAI)
router.post('/documentation', generateDocumentation)
router.post('/analyze', analyzeCode)
router.post('/suggestions', suggestImprovements)
router.post('/translate', translateCode)
router.post('/readme', generateREADME)
router.get('/usage', getAIUsageStats)

export { router as aiRoutes }

