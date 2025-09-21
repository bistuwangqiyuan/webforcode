import { Request, Response, NextFunction } from 'express'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import { CustomError, AuthRequest } from '@/middleware/errorHandler'
import { sendEmail } from '@/services/emailService'

const prisma = new PrismaClient()

const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  visibility: z.enum(['PUBLIC', 'PRIVATE', 'ORGANIZATION']).default('PRIVATE'),
  language: z.string().optional(),
  framework: z.string().optional(),
})

const updateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  visibility: z.enum(['PUBLIC', 'PRIVATE', 'ORGANIZATION']).optional(),
  language: z.string().optional(),
  framework: z.string().optional(),
})

export const createProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, description, visibility, language, framework } = createProjectSchema.parse(req.body)

    const project = await prisma.project.create({
      data: {
        name,
        description,
        visibility,
        language,
        framework,
        ownerId: req.user!.id,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
      },
    })

    // Create default main branch
    await prisma.branch.create({
      data: {
        projectId: project.id,
        name: 'main',
        isDefault: true,
      },
    })

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project,
    })
  } catch (error) {
    next(error)
  }
}

export const getProjects = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 10, status, visibility } = req.query

    const where: any = {
      OR: [
        { ownerId: req.user!.id },
        { members: { some: { userId: req.user!.id } } },
      ],
    }

    if (status) {
      where.status = status
    }

    if (visibility) {
      where.visibility = visibility
    }

    const projects = await prisma.project.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
        _count: {
          select: {
            files: true,
            commits: true,
            members: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    })

    const total = await prisma.project.count({ where })

    res.json({
      success: true,
      data: {
        projects,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    })
  } catch (error) {
    next(error)
  }
}

export const getProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params

    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
        files: {
          where: { parentId: null },
          orderBy: { name: 'asc' },
        },
        branches: {
          orderBy: { isDefault: 'desc' },
        },
        _count: {
          select: {
            files: true,
            commits: true,
            members: true,
            deployments: true,
          },
        },
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    res.json({
      success: true,
      data: project,
    })
  } catch (error) {
    next(error)
  }
}

export const updateProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const updateData = updateProjectSchema.parse(req.body)

    // Check if user has permission to update
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { 
            members: { 
              some: { 
                userId: req.user!.id,
                role: { in: ['admin', 'owner'] }
              }
            }
          },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found or insufficient permissions', 404)
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: updateData,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
      },
    })

    res.json({
      success: true,
      message: 'Project updated successfully',
      data: updatedProject,
    })
  } catch (error) {
    next(error)
  }
}

export const deleteProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params

    // Only project owner can delete
    const project = await prisma.project.findFirst({
      where: {
        id,
        ownerId: req.user!.id,
      },
    })

    if (!project) {
      throw new CustomError('Project not found or insufficient permissions', 404)
    }

    await prisma.project.delete({
      where: { id },
    })

    res.json({
      success: true,
      message: 'Project deleted successfully',
    })
  } catch (error) {
    next(error)
  }
}

export const inviteUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const { email, role = 'member' } = req.body

    // Check if user has permission to invite
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { 
            members: { 
              some: { 
                userId: req.user!.id,
                role: { in: ['admin', 'owner'] }
              }
            }
          },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found or insufficient permissions', 404)
    }

    // Check if user is already a member
    const existingMember = await prisma.projectMember.findFirst({
      where: {
        projectId: id,
        user: { email },
      },
    })

    if (existingMember) {
      throw new CustomError('User is already a member of this project', 400)
    }

    // Generate invitation token
    const token = Math.random().toString(36).substring(7)
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

    const invitation = await prisma.projectInvitation.create({
      data: {
        projectId: id,
        senderId: req.user!.id,
        email,
        role,
        token,
        expiresAt,
      },
    })

    // Send invitation email
    await sendEmail({
      to: email,
      subject: `Invitation to join ${project.name} on CodeCollab`,
      template: 'project-invitation',
      data: {
        name: 'Developer', // Would get from user profile if they exist
        inviterName: req.user!.name || 'A team member',
        projectName: project.name,
        token,
      },
    })

    res.status(201).json({
      success: true,
      message: 'Invitation sent successfully',
      data: invitation,
    })
  } catch (error) {
    next(error)
  }
}

export const getProjectMembers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const members = await prisma.projectMember.findMany({
      where: { projectId: id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
            email: true,
          },
        },
      },
      orderBy: { joinedAt: 'asc' },
    })

    res.json({
      success: true,
      data: members,
    })
  } catch (error) {
    next(error)
  }
}

export const removeMember = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id, userId } = req.params

    // Check if user has permission to remove members
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { 
            members: { 
              some: { 
                userId: req.user!.id,
                role: { in: ['admin', 'owner'] }
              }
            }
          },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found or insufficient permissions', 404)
    }

    // Cannot remove project owner
    if (project.ownerId === userId) {
      throw new CustomError('Cannot remove project owner', 400)
    }

    await prisma.projectMember.delete({
      where: {
        projectId_userId: {
          projectId: id,
          userId,
        },
      },
    })

    res.json({
      success: true,
      message: 'Member removed successfully',
    })
  } catch (error) {
    next(error)
  }
}

export const updateMemberRole = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id, userId } = req.params
    const { role } = req.body

    // Check if user has permission to update member roles
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { 
            members: { 
              some: { 
                userId: req.user!.id,
                role: { in: ['admin', 'owner'] }
              }
            }
          },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found or insufficient permissions', 404)
    }

    const updatedMember = await prisma.projectMember.update({
      where: {
        projectId_userId: {
          projectId: id,
          userId,
        },
      },
      data: { role },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
      },
    })

    res.json({
      success: true,
      message: 'Member role updated successfully',
      data: updatedMember,
    })
  } catch (error) {
    next(error)
  }
}

export const acceptInvitation = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { token } = req.params

    const invitation = await prisma.projectInvitation.findFirst({
      where: {
        token,
        expiresAt: { gt: new Date() },
      },
      include: { project: true },
    })

    if (!invitation) {
      throw new CustomError('Invalid or expired invitation', 400)
    }

    // Check if user is already a member
    const existingMember = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId: invitation.projectId,
          userId: req.user!.id,
        },
      },
    })

    if (existingMember) {
      throw new CustomError('You are already a member of this project', 400)
    }

    // Add user to project
    await prisma.projectMember.create({
      data: {
        projectId: invitation.projectId,
        userId: req.user!.id,
        role: invitation.role,
      },
    })

    // Mark invitation as accepted
    await prisma.projectInvitation.update({
      where: { id: invitation.id },
      data: { acceptedAt: new Date() },
    })

    res.json({
      success: true,
      message: 'Invitation accepted successfully',
      data: {
        project: invitation.project,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const declineInvitation = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { token } = req.params

    const invitation = await prisma.projectInvitation.findFirst({
      where: {
        token,
        expiresAt: { gt: new Date() },
      },
    })

    if (!invitation) {
      throw new CustomError('Invalid or expired invitation', 400)
    }

    // Delete the invitation
    await prisma.projectInvitation.delete({
      where: { id: invitation.id },
    })

    res.json({
      success: true,
      message: 'Invitation declined successfully',
    })
  } catch (error) {
    next(error)
  }
}

// File management functions
export const getProjectFiles = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const { path = '/' } = req.query

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const files = await prisma.projectFile.findMany({
      where: {
        projectId: id,
        path: path as string,
      },
      orderBy: [
        { type: 'asc' },
        { name: 'asc' },
      ],
    })

    res.json({
      success: true,
      data: files,
    })
  } catch (error) {
    next(error)
  }
}

export const createFile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const { name, path, content, type = 'FILE' } = req.body

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const file = await prisma.projectFile.create({
      data: {
        projectId: id,
        name,
        path,
        content,
        type,
        size: content?.length || 0,
      },
    })

    res.status(201).json({
      success: true,
      message: 'File created successfully',
      data: file,
    })
  } catch (error) {
    next(error)
  }
}

export const updateFile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id, fileId } = req.params
    const { content, name } = req.body

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const file = await prisma.projectFile.update({
      where: { id: fileId },
      data: {
        content,
        name,
        size: content?.length || 0,
      },
    })

    res.json({
      success: true,
      message: 'File updated successfully',
      data: file,
    })
  } catch (error) {
    next(error)
  }
}

export const deleteFile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id, fileId } = req.params

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    await prisma.projectFile.delete({
      where: { id: fileId },
    })

    res.json({
      success: true,
      message: 'File deleted successfully',
    })
  } catch (error) {
    next(error)
  }
}

// Branch management functions
export const getProjectBranches = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const branches = await prisma.branch.findMany({
      where: { projectId: id },
      include: {
        _count: {
          select: { commits: true },
        },
      },
      orderBy: { isDefault: 'desc' },
    })

    res.json({
      success: true,
      data: branches,
    })
  } catch (error) {
    next(error)
  }
}

export const createBranch = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const { name } = req.body

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    // Check if branch already exists
    const existingBranch = await prisma.branch.findUnique({
      where: {
        projectId_name: {
          projectId: id,
          name,
        },
      },
    })

    if (existingBranch) {
      throw new CustomError('Branch already exists', 400)
    }

    const branch = await prisma.branch.create({
      data: {
        projectId: id,
        name,
      },
    })

    res.status(201).json({
      success: true,
      message: 'Branch created successfully',
      data: branch,
    })
  } catch (error) {
    next(error)
  }
}

export const deleteBranch = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id, branchId } = req.params

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const branch = await prisma.branch.findUnique({
      where: { id: branchId },
    })

    if (!branch) {
      throw new CustomError('Branch not found', 404)
    }

    if (branch.isDefault) {
      throw new CustomError('Cannot delete default branch', 400)
    }

    await prisma.branch.delete({
      where: { id: branchId },
    })

    res.json({
      success: true,
      message: 'Branch deleted successfully',
    })
  } catch (error) {
    next(error)
  }
}

// Commit management functions
export const getProjectCommits = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const { branch = 'main', page = 1, limit = 20 } = req.query

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const commits = await prisma.commit.findMany({
      where: {
        projectId: id,
        branch: {
          name: branch as string,
        },
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: { files: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    })

    const total = await prisma.commit.count({
      where: {
        projectId: id,
        branch: {
          name: branch as string,
        },
      },
    })

    res.json({
      success: true,
      data: {
        commits,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit)),
        },
      },
    })
  } catch (error) {
    next(error)
  }
}

export const createCommit = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const { message, files, branch = 'main' } = req.body

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    // Get or create branch
    let branchRecord = await prisma.branch.findUnique({
      where: {
        projectId_name: {
          projectId: id,
          name: branch,
        },
      },
    })

    if (!branchRecord) {
      branchRecord = await prisma.branch.create({
        data: {
          projectId: id,
          name: branch,
        },
      })
    }

    // Create commit
    const commit = await prisma.commit.create({
      data: {
        projectId: id,
        branchId: branchRecord.id,
        authorId: req.user!.id,
        message,
        hash: Math.random().toString(36).substring(7),
      },
    })

    // Create commit files
    if (files && files.length > 0) {
      await Promise.all(
        files.map((file: any) =>
          prisma.commitFile.create({
            data: {
              commitId: commit.id,
              fileId: file.id,
              action: file.action || 'modify',
              diff: file.diff,
            },
          })
        )
      )
    }

    res.status(201).json({
      success: true,
      message: 'Commit created successfully',
      data: commit,
    })
  } catch (error) {
    next(error)
  }
}

