import { Server, Socket } from 'socket.io'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

interface AuthenticatedSocket extends Socket {
  userId?: string
  userEmail?: string
}

export const socketHandler = (io: Server) => {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1]
      
      if (!token) {
        return next(new Error('Authentication error'))
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, email: true, name: true },
      })

      if (!user) {
        return next(new Error('User not found'))
      }

      socket.userId = user.id
      socket.userEmail = user.email
      next()
    } catch (error) {
      next(new Error('Authentication error'))
    }
  })

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User ${socket.userEmail} connected with socket ${socket.id}`)

    // Join user to their personal room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`)
    }

    // Project collaboration events
    socket.on('join-project', async (projectId: string) => {
      try {
        // Verify user has access to project
        const membership = await prisma.projectMember.findUnique({
          where: {
            projectId_userId: {
              projectId,
              userId: socket.userId!,
            },
          },
        })

        if (!membership && socket.userId) {
          // Check if user is owner
          const project = await prisma.project.findFirst({
            where: {
              id: projectId,
              ownerId: socket.userId,
            },
          })

          if (!project) {
            socket.emit('error', { message: 'Access denied' })
            return
          }
        }

        socket.join(`project:${projectId}`)
        socket.emit('joined-project', { projectId })

        // Notify other users in the project
        socket.to(`project:${projectId}`).emit('user-joined', {
          userId: socket.userId,
          userEmail: socket.userEmail,
          socketId: socket.id,
        })
      } catch (error) {
        socket.emit('error', { message: 'Failed to join project' })
      }
    })

    socket.on('leave-project', (projectId: string) => {
      socket.leave(`project:${projectId}`)
      socket.to(`project:${projectId}`).emit('user-left', {
        userId: socket.userId,
        userEmail: socket.userEmail,
        socketId: socket.id,
      })
    })

    // Real-time code editing events
    socket.on('code-change', (data: {
      projectId: string
      fileId: string
      changes: any[]
      version: number
    }) => {
      socket.to(`project:${data.projectId}`).emit('code-change', {
        ...data,
        userId: socket.userId,
        userEmail: socket.userEmail,
        timestamp: new Date(),
      })
    })

    socket.on('cursor-position', (data: {
      projectId: string
      fileId: string
      position: { line: number; column: number }
    }) => {
      socket.to(`project:${data.projectId}`).emit('cursor-position', {
        ...data,
        userId: socket.userId,
        userEmail: socket.userEmail,
        socketId: socket.id,
      })
    })

    socket.on('selection-change', (data: {
      projectId: string
      fileId: string
      selection: any
    }) => {
      socket.to(`project:${data.projectId}`).emit('selection-change', {
        ...data,
        userId: socket.userId,
        userEmail: socket.userEmail,
        socketId: socket.id,
      })
    })

    // Chat and comments
    socket.on('send-message', async (data: {
      projectId: string
      message: string
      type: 'chat' | 'comment'
      fileId?: string
      lineNumber?: number
    }) => {
      try {
        const messageData = {
          ...data,
          userId: socket.userId,
          userEmail: socket.userEmail,
          timestamp: new Date(),
        }

        // Broadcast to all users in the project
        io.to(`project:${data.projectId}`).emit('new-message', messageData)

        // Save to database if it's a comment
        if (data.type === 'comment') {
          await prisma.comment.create({
            data: {
              projectId: data.projectId,
              userId: socket.userId!,
              fileId: data.fileId,
              lineNumber: data.lineNumber,
              content: data.message,
            },
          })
        }
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' })
      }
    })

    // Deployment status updates
    socket.on('subscribe-deployment', (deploymentId: string) => {
      socket.join(`deployment:${deploymentId}`)
    })

    socket.on('unsubscribe-deployment', (deploymentId: string) => {
      socket.leave(`deployment:${deploymentId}`)
    })

    // AI code generation progress
    socket.on('subscribe-ai-request', (requestId: string) => {
      socket.join(`ai-request:${requestId}`)
    })

    socket.on('unsubscribe-ai-request', (requestId: string) => {
      socket.leave(`ai-request:${requestId}`)
    })

    // Typing indicators
    socket.on('typing-start', (data: {
      projectId: string
      fileId: string
    }) => {
      socket.to(`project:${data.projectId}`).emit('user-typing', {
        userId: socket.userId,
        userEmail: socket.userEmail,
        fileId: data.fileId,
        isTyping: true,
      })
    })

    socket.on('typing-stop', (data: {
      projectId: string
      fileId: string
    }) => {
      socket.to(`project:${data.projectId}`).emit('user-typing', {
        userId: socket.userId,
        userEmail: socket.userEmail,
        fileId: data.fileId,
        isTyping: false,
      })
    })

    socket.on('disconnect', () => {
      console.log(`User ${socket.userEmail} disconnected`)
      
      // Notify all projects the user was in
      socket.rooms.forEach(room => {
        if (room.startsWith('project:')) {
          socket.to(room).emit('user-left', {
            userId: socket.userId,
            userEmail: socket.userEmail,
            socketId: socket.id,
          })
        }
      })
    })
  })

  // Deployment status broadcasting
  export const broadcastDeploymentStatus = (deploymentId: string, status: any) => {
    io.to(`deployment:${deploymentId}`).emit('deployment-status-update', {
      deploymentId,
      status,
      timestamp: new Date(),
    })
  }

  // AI request progress broadcasting
  export const broadcastAIProgress = (requestId: string, progress: any) => {
    io.to(`ai-request:${requestId}`).emit('ai-progress-update', {
      requestId,
      progress,
      timestamp: new Date(),
    })
  }

  // Notification broadcasting
  export const broadcastNotification = (userId: string, notification: any) => {
    io.to(`user:${userId}`).emit('notification', {
      ...notification,
      timestamp: new Date(),
    })
  }
}

