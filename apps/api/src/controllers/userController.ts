import { Request, Response, NextFunction } from 'express'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import { CustomError, AuthRequest } from '@/middleware/errorHandler'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  username: z.string().min(3).optional(),
  bio: z.string().max(500).optional(),
  avatar: z.string().url().optional(),
})

export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        name: true,
        username: true,
        bio: true,
        avatar: true,
        role: true,
        isEmailVerified: true,
        twoFactorEnabled: true,
        createdAt: true,
        lastLoginAt: true,
      },
    })

    if (!user) {
      throw new CustomError('User not found', 404)
    }

    res.json({
      success: true,
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, username, bio, avatar } = updateProfileSchema.parse(req.body)

    // Check if username is already taken
    if (username) {
      const existingUser = await prisma.user.findFirst({
        where: {
          username,
          id: { not: req.user!.id },
        },
      })

      if (existingUser) {
        throw new CustomError('Username already taken', 400)
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        name,
        username,
        bio,
        avatar,
      },
      select: {
        id: true,
        email: true,
        name: true,
        username: true,
        bio: true,
        avatar: true,
        role: true,
        updatedAt: true,
      },
    })

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    })
  } catch (error) {
    next(error)
  }
}

export const deleteAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { password } = req.body

    if (!password) {
      throw new CustomError('Password required for account deletion', 400)
    }

    // Verify password
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
    })

    if (!user) {
      throw new CustomError('User not found', 404)
    }

    const isPasswordValid = await bcrypt.compare(password, user.password!)
    if (!isPasswordValid) {
      throw new CustomError('Invalid password', 401)
    }

    // Delete user account
    await prisma.user.delete({
      where: { id: req.user!.id },
    })

    res.json({
      success: true,
      message: 'Account deleted successfully',
    })
  } catch (error) {
    next(error)
  }
}

export const getUserProjects = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 10, status } = req.query

    const where: any = {
      OR: [
        { ownerId: req.user!.id },
        { members: { some: { userId: req.user!.id } } },
      ],
    }

    if (status) {
      where.status = status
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

export const getUserActivity = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20 } = req.query

    const activities = await prisma.$queryRaw`
      SELECT 
        'commit' as type,
        c.message as description,
        c.created_at as timestamp,
        p.name as project_name,
        p.id as project_id
      FROM commits c
      JOIN projects p ON c.project_id = p.id
      WHERE c.author_id = ${req.user!.id}
      
      UNION ALL
      
      SELECT 
        'ai_request' as type,
        ar.type as description,
        ar.created_at as timestamp,
        p.name as project_name,
        p.id as project_id
      FROM ai_requests ar
      LEFT JOIN projects p ON ar.project_id = p.id
      WHERE ar.user_id = ${req.user!.id}
      
      ORDER BY timestamp DESC
      LIMIT ${Number(limit)}
      OFFSET ${(Number(page) - 1) * Number(limit)}
    `

    res.json({
      success: true,
      data: activities,
    })
  } catch (error) {
    next(error)
  }
}

export const enableTwoFactor = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // In a real implementation, you would generate a 2FA secret
    const twoFactorSecret = Math.random().toString(36).substring(7)

    await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        twoFactorSecret,
      },
    })

    res.json({
      success: true,
      message: 'Two-factor authentication enabled',
      data: {
        secret: twoFactorSecret, // In production, this should be sent via email/SMS
      },
    })
  } catch (error) {
    next(error)
  }
}

export const disableTwoFactor = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { password, code } = req.body

    if (!password || !code) {
      throw new CustomError('Password and 2FA code required', 400)
    }

    // Verify password
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
    })

    if (!user) {
      throw new CustomError('User not found', 404)
    }

    const isPasswordValid = await bcrypt.compare(password, user.password!)
    if (!isPasswordValid) {
      throw new CustomError('Invalid password', 401)
    }

    // In a real implementation, you would verify the 2FA code here
    // For now, we'll just disable it
    await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
      },
    })

    res.json({
      success: true,
      message: 'Two-factor authentication disabled',
    })
  } catch (error) {
    next(error)
  }
}

export const verifyTwoFactor = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code } = req.body

    if (!code) {
      throw new CustomError('2FA code required', 400)
    }

    // In a real implementation, you would verify the 2FA code here
    // For now, we'll just return success
    res.json({
      success: true,
      message: 'Two-factor authentication verified',
    })
  } catch (error) {
    next(error)
  }
}

