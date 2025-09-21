import { Request, Response, NextFunction } from 'express'
import { PrismaClient } from '@prisma/client'
import { CustomError, AuthRequest } from '@/middleware/errorHandler'

const prisma = new PrismaClient()

export const deployProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params
    const { environment = 'production', branch = 'main' } = req.body

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    // Create deployment record
    const deployment = await prisma.deployment.create({
      data: {
        projectId,
        userId: req.user!.id,
        branch,
        commitHash: Math.random().toString(36).substring(7),
        status: 'PENDING',
        environment,
      },
    })

    // In a real implementation, this would trigger the actual deployment
    // For now, we'll simulate the deployment process
    setTimeout(async () => {
      await prisma.deployment.update({
        where: { id: deployment.id },
        data: { 
          status: 'BUILDING',
          logs: 'Building application...\nInstalling dependencies...\nCompiling code...',
        },
      })

      setTimeout(async () => {
        await prisma.deployment.update({
          where: { id: deployment.id },
          data: { 
            status: 'DEPLOYING',
            logs: 'Building application...\nInstalling dependencies...\nCompiling code...\nDeploying to cloud...',
          },
        })

        setTimeout(async () => {
          await prisma.deployment.update({
            where: { id: deployment.id },
            data: { 
              status: 'SUCCESS',
              url: `https://${project.name.toLowerCase().replace(/\s+/g, '-')}-${deployment.id}.codecollab.app`,
              logs: 'Building application...\nInstalling dependencies...\nCompiling code...\nDeploying to cloud...\nDeployment completed successfully!',
              completedAt: new Date(),
            },
          })
        }, 3000)
      }, 2000)
    }, 1000)

    res.status(201).json({
      success: true,
      message: 'Deployment started successfully',
      data: deployment,
    })
  } catch (error) {
    next(error)
  }
}

export const getDeployments = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params
    const { page = 1, limit = 10, status } = req.query

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const where: any = { projectId }
    if (status) {
      where.status = status
    }

    const deployments = await prisma.deployment.findMany({
      where,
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
      orderBy: { startedAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    })

    const total = await prisma.deployment.count({ where })

    res.json({
      success: true,
      data: {
        deployments,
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

export const getDeployment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectId, deploymentId } = req.params

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const deployment = await prisma.deployment.findFirst({
      where: {
        id: deploymentId,
        projectId,
      },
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

    if (!deployment) {
      throw new CustomError('Deployment not found', 404)
    }

    res.json({
      success: true,
      data: deployment,
    })
  } catch (error) {
    next(error)
  }
}

export const getDeploymentLogs = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectId, deploymentId } = req.params

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const deployment = await prisma.deployment.findFirst({
      where: {
        id: deploymentId,
        projectId,
      },
      select: {
        id: true,
        logs: true,
        status: true,
      },
    })

    if (!deployment) {
      throw new CustomError('Deployment not found', 404)
    }

    res.json({
      success: true,
      data: {
        logs: deployment.logs || '',
        status: deployment.status,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const cancelDeployment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectId, deploymentId } = req.params

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const deployment = await prisma.deployment.findFirst({
      where: {
        id: deploymentId,
        projectId,
      },
    })

    if (!deployment) {
      throw new CustomError('Deployment not found', 404)
    }

    if (deployment.status === 'SUCCESS' || deployment.status === 'FAILED' || deployment.status === 'CANCELLED') {
      throw new CustomError('Cannot cancel completed deployment', 400)
    }

    const updatedDeployment = await prisma.deployment.update({
      where: { id: deploymentId },
      data: {
        status: 'CANCELLED',
        completedAt: new Date(),
      },
    })

    res.json({
      success: true,
      message: 'Deployment cancelled successfully',
      data: updatedDeployment,
    })
  } catch (error) {
    next(error)
  }
}

export const redeployProject = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectId, deploymentId } = req.params
    const { environment } = req.body

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const originalDeployment = await prisma.deployment.findFirst({
      where: {
        id: deploymentId,
        projectId,
      },
    })

    if (!originalDeployment) {
      throw new CustomError('Original deployment not found', 404)
    }

    // Create new deployment with same settings
    const newDeployment = await prisma.deployment.create({
      data: {
        projectId,
        userId: req.user!.id,
        branch: originalDeployment.branch,
        commitHash: originalDeployment.commitHash,
        status: 'PENDING',
        environment: environment || originalDeployment.environment,
      },
    })

    // Simulate deployment process
    setTimeout(async () => {
      await prisma.deployment.update({
        where: { id: newDeployment.id },
        data: { 
          status: 'BUILDING',
          logs: 'Building application...\nInstalling dependencies...\nCompiling code...',
        },
      })

      setTimeout(async () => {
        await prisma.deployment.update({
          where: { id: newDeployment.id },
          data: { 
            status: 'DEPLOYING',
            logs: 'Building application...\nInstalling dependencies...\nCompiling code...\nDeploying to cloud...',
          },
        })

        setTimeout(async () => {
          await prisma.deployment.update({
            where: { id: newDeployment.id },
            data: { 
              status: 'SUCCESS',
              url: `https://${project.name.toLowerCase().replace(/\s+/g, '-')}-${newDeployment.id}.codecollab.app`,
              logs: 'Building application...\nInstalling dependencies...\nCompiling code...\nDeploying to cloud...\nDeployment completed successfully!',
              completedAt: new Date(),
            },
          })
        }, 3000)
      }, 2000)
    }, 1000)

    res.status(201).json({
      success: true,
      message: 'Redeployment started successfully',
      data: newDeployment,
    })
  } catch (error) {
    next(error)
  }
}

export const getDeploymentStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectId, deploymentId } = req.params

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    const deployment = await prisma.deployment.findFirst({
      where: {
        id: deploymentId,
        projectId,
      },
      select: {
        id: true,
        status: true,
        startedAt: true,
        completedAt: true,
        url: true,
      },
    })

    if (!deployment) {
      throw new CustomError('Deployment not found', 404)
    }

    res.json({
      success: true,
      data: {
        status: deployment.status,
        startedAt: deployment.startedAt,
        completedAt: deployment.completedAt,
        url: deployment.url,
        duration: deployment.completedAt 
          ? deployment.completedAt.getTime() - deployment.startedAt.getTime()
          : Date.now() - deployment.startedAt.getTime(),
      },
    })
  } catch (error) {
    next(error)
  }
}

export const updateDeploymentSettings = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.params
    const { autoDeploy, environment, buildCommand, deployCommand } = req.body

    // Check if user has access to project
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: req.user!.id },
          { members: { some: { userId: req.user!.id } } },
        ],
      },
    })

    if (!project) {
      throw new CustomError('Project not found', 404)
    }

    // In a real implementation, this would update deployment settings
    // For now, we'll just return success
    res.json({
      success: true,
      message: 'Deployment settings updated successfully',
      data: {
        autoDeploy,
        environment,
        buildCommand,
        deployCommand,
      },
    })
  } catch (error) {
    next(error)
  }
}

