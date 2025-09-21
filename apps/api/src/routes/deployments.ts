import express from 'express'
import { 
  deployProject,
  getDeployments,
  getDeployment,
  getDeploymentLogs,
  cancelDeployment,
  redeployProject,
  getDeploymentStatus,
  updateDeploymentSettings
} from '@/controllers/deploymentController'
import { authenticateToken } from '@/middleware/auth'

const router = express.Router()

// All routes require authentication
router.use(authenticateToken)

// Deployment operations
router.post('/:projectId/deploy', deployProject)
router.get('/:projectId', getDeployments)
router.get('/:projectId/:deploymentId', getDeployment)
router.get('/:projectId/:deploymentId/logs', getDeploymentLogs)
router.post('/:projectId/:deploymentId/cancel', cancelDeployment)
router.post('/:projectId/:deploymentId/redeploy', redeployProject)
router.get('/:projectId/:deploymentId/status', getDeploymentStatus)
router.put('/:projectId/settings', updateDeploymentSettings)

export { router as deploymentRoutes }

