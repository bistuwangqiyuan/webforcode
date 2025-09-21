import express from 'express'
import { 
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  inviteUser,
  removeMember,
  updateMemberRole,
  getProjectMembers,
  acceptInvitation,
  declineInvitation,
  getProjectFiles,
  createFile,
  updateFile,
  deleteFile,
  getProjectBranches,
  createBranch,
  deleteBranch,
  getProjectCommits,
  createCommit
} from '@/controllers/projectController'
import { authenticateToken, requireRole } from '@/middleware/auth'

const router = express.Router()

// All routes require authentication
router.use(authenticateToken)

// Project CRUD
router.post('/', createProject)
router.get('/', getProjects)
router.get('/:id', getProject)
router.put('/:id', updateProject)
router.delete('/:id', deleteProject)

// Project members
router.get('/:id/members', getProjectMembers)
router.post('/:id/invite', inviteUser)
router.delete('/:id/members/:userId', removeMember)
router.put('/:id/members/:userId/role', updateMemberRole)

// Invitations
router.post('/invitations/:token/accept', acceptInvitation)
router.post('/invitations/:token/decline', declineInvitation)

// Files
router.get('/:id/files', getProjectFiles)
router.post('/:id/files', createFile)
router.put('/:id/files/:fileId', updateFile)
router.delete('/:id/files/:fileId', deleteFile)

// Branches
router.get('/:id/branches', getProjectBranches)
router.post('/:id/branches', createBranch)
router.delete('/:id/branches/:branchId', deleteBranch)

// Commits
router.get('/:id/commits', getProjectCommits)
router.post('/:id/commits', createCommit)

export { router as projectRoutes }

