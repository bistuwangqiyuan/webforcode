import { Request, Response, NextFunction } from 'express'
import { CustomError, AuthRequest } from '@/middleware/errorHandler'
import { aiService } from '@/services/aiService'

export const chatWithAI = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { message, context } = req.body

    if (!message) {
      throw new CustomError('Message is required', 400)
    }

    const result = await aiService.chatWithAI(message, req.user!.id, context)

    res.json({
      success: true,
      message: 'AI response generated',
      data: result,
    })
  } catch (error) {
    next(error)
  }
}

export const generateDocumentation = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, language, format = 'markdown' } = req.body

    if (!code) {
      throw new CustomError('Code is required', 400)
    }

    const prompt = `Generate comprehensive documentation for this ${language || 'code'} in ${format} format:\n\n${code}\n\nInclude:\n- Overview and purpose\n- Function/method descriptions\n- Parameters and return values\n- Usage examples\n- Notes and warnings`

    const result = await aiService.chatWithAI(prompt, req.user!.id, `Documentation generation for ${language || 'unknown language'}`)

    res.json({
      success: true,
      message: 'Documentation generated successfully',
      data: {
        documentation: result.response,
        format,
        tokens: result.tokens,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const analyzeCode = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, language, analysisType = 'comprehensive' } = req.body

    if (!code) {
      throw new CustomError('Code is required', 400)
    }

    let prompt = `Perform a ${analysisType} analysis of this ${language || 'code'}:\n\n${code}\n\n`

    switch (analysisType) {
      case 'security':
        prompt += 'Focus on security vulnerabilities, potential exploits, and security best practices.'
        break
      case 'performance':
        prompt += 'Focus on performance bottlenecks, optimization opportunities, and efficiency.'
        break
      case 'maintainability':
        prompt += 'Focus on code maintainability, readability, and adherence to best practices.'
        break
      case 'comprehensive':
      default:
        prompt += 'Provide a comprehensive analysis covering security, performance, maintainability, and best practices.'
        break
    }

    const result = await aiService.chatWithAI(prompt, req.user!.id, `${analysisType} code analysis for ${language || 'unknown language'}`)

    res.json({
      success: true,
      message: 'Code analysis completed',
      data: {
        analysis: result.response,
        analysisType,
        tokens: result.tokens,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const suggestImprovements = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, language, focus = 'general' } = req.body

    if (!code) {
      throw new CustomError('Code is required', 400)
    }

    let prompt = `Suggest improvements for this ${language || 'code'}:\n\n${code}\n\n`

    switch (focus) {
      case 'performance':
        prompt += 'Focus on performance optimizations and efficiency improvements.'
        break
      case 'readability':
        prompt += 'Focus on code readability and maintainability improvements.'
        break
      case 'security':
        prompt += 'Focus on security improvements and vulnerability fixes.'
        break
      case 'best-practices':
        prompt += 'Focus on adherence to coding best practices and standards.'
        break
      case 'general':
      default:
        prompt += 'Provide general improvement suggestions covering all aspects.'
        break
    }

    const result = await aiService.chatWithAI(prompt, req.user!.id, `Code improvement suggestions for ${language || 'unknown language'}`)

    res.json({
      success: true,
      message: 'Improvement suggestions generated',
      data: {
        suggestions: result.response,
        focus,
        tokens: result.tokens,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const translateCode = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, fromLanguage, toLanguage } = req.body

    if (!code || !fromLanguage || !toLanguage) {
      throw new CustomError('Code, fromLanguage, and toLanguage are required', 400)
    }

    const prompt = `Translate this ${fromLanguage} code to ${toLanguage}:\n\n${code}\n\nMaintain the same functionality and logic while adapting to ${toLanguage} syntax and conventions.`

    const result = await aiService.chatWithAI(prompt, req.user!.id, `Code translation from ${fromLanguage} to ${toLanguage}`)

    res.json({
      success: true,
      message: 'Code translated successfully',
      data: {
        translatedCode: result.response,
        fromLanguage,
        toLanguage,
        tokens: result.tokens,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const generateREADME = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { projectName, description, features, technologies, installation, usage } = req.body

    if (!projectName) {
      throw new CustomError('Project name is required', 400)
    }

    let prompt = `Generate a comprehensive README.md file for a project named "${projectName}".\n\n`

    if (description) prompt += `Description: ${description}\n`
    if (features) prompt += `Features: ${features}\n`
    if (technologies) prompt += `Technologies: ${technologies}\n`
    if (installation) prompt += `Installation: ${installation}\n`
    if (usage) prompt += `Usage: ${usage}\n`

    prompt += `\nInclude sections for:\n- Project title and description\n- Features\n- Installation\n- Usage\n- Contributing\n- License\n- Contact information`

    const result = await aiService.chatWithAI(prompt, req.user!.id, `README generation for ${projectName}`)

    res.json({
      success: true,
      message: 'README generated successfully',
      data: {
        readme: result.response,
        projectName,
        tokens: result.tokens,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const getAIUsageStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { PrismaClient } = await import('@prisma/client')
    const prisma = new PrismaClient()

    const { period = '30d' } = req.query

    let dateFilter: any = {}
    const now = new Date()

    switch (period) {
      case '7d':
        dateFilter = {
          createdAt: {
            gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
          },
        }
        break
      case '30d':
        dateFilter = {
          createdAt: {
            gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          },
        }
        break
      case '90d':
        dateFilter = {
          createdAt: {
            gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
          },
        }
        break
      default:
        dateFilter = {}
        break
    }

    const stats = await prisma.aIRequest.aggregate({
      where: {
        userId: req.user!.id,
        ...dateFilter,
      },
      _count: {
        id: true,
      },
      _sum: {
        tokens: true,
        cost: true,
      },
    })

    const requestsByType = await prisma.aIRequest.groupBy({
      by: ['type'],
      where: {
        userId: req.user!.id,
        ...dateFilter,
      },
      _count: {
        id: true,
      },
      _sum: {
        tokens: true,
        cost: true,
      },
    })

    res.json({
      success: true,
      data: {
        totalRequests: stats._count.id || 0,
        totalTokens: stats._sum.tokens || 0,
        totalCost: stats._sum.cost || 0,
        requestsByType,
        period,
      },
    })
  } catch (error) {
    next(error)
  }
}

