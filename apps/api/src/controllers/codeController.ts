import { Request, Response, NextFunction } from 'express'
import { CustomError, AuthRequest } from '@/middleware/errorHandler'
import { aiService } from '@/services/aiService'

export const generateCode = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { prompt, language, framework, context } = req.body

    if (!prompt) {
      throw new CustomError('Prompt is required', 400)
    }

    const result = await aiService.generateCode({
      prompt,
      language: language || 'javascript',
      framework,
      context,
      projectId: req.body.projectId,
      userId: req.user!.id,
    })

    res.json({
      success: true,
      message: 'Code generated successfully',
      data: result,
    })
  } catch (error) {
    next(error)
  }
}

export const reviewCode = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, language, focus } = req.body

    if (!code) {
      throw new CustomError('Code is required', 400)
    }

    const result = await aiService.reviewCode({
      code,
      language: language || 'javascript',
      focus,
      projectId: req.body.projectId,
      userId: req.user!.id,
    })

    res.json({
      success: true,
      message: 'Code review completed',
      data: result,
    })
  } catch (error) {
    next(error)
  }
}

export const optimizeCode = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, language, metrics } = req.body

    if (!code) {
      throw new CustomError('Code is required', 400)
    }

    const result = await aiService.optimizeCode({
      code,
      language: language || 'javascript',
      metrics,
      projectId: req.body.projectId,
      userId: req.user!.id,
    })

    res.json({
      success: true,
      message: 'Code optimization completed',
      data: result,
    })
  } catch (error) {
    next(error)
  }
}

export const generateTests = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, language, testFramework } = req.body

    if (!code) {
      throw new CustomError('Code is required', 400)
    }

    const result = await aiService.generateTests({
      code,
      language: language || 'javascript',
      testFramework,
      projectId: req.body.projectId,
      userId: req.user!.id,
    })

    res.json({
      success: true,
      message: 'Tests generated successfully',
      data: result,
    })
  } catch (error) {
    next(error)
  }
}

export const debugCode = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, language, error } = req.body

    if (!code) {
      throw new CustomError('Code is required', 400)
    }

    // Use code review service for debugging
    const result = await aiService.reviewCode({
      code,
      language: language || 'javascript',
      focus: ['error', 'bug', 'issue'],
      projectId: req.body.projectId,
      userId: req.user!.id,
    })

    res.json({
      success: true,
      message: 'Code debugging completed',
      data: {
        issues: result.issues,
        summary: result.summary,
        suggestions: result.suggestions,
        tokens: result.tokens,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const explainCode = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, language } = req.body

    if (!code) {
      throw new CustomError('Code is required', 400)
    }

    const prompt = `Explain this ${language || 'code'} in detail:\n\n${code}\n\nProvide a clear explanation of what this code does, how it works, and any important details.`

    const result = await aiService.chatWithAI(prompt, req.user!.id, `Code explanation request for ${language || 'unknown language'}`)

    res.json({
      success: true,
      message: 'Code explanation completed',
      data: {
        explanation: result.response,
        tokens: result.tokens,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const refactorCode = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, language, goal } = req.body

    if (!code) {
      throw new CustomError('Code is required', 400)
    }

    const prompt = `Refactor this ${language || 'code'} with the goal of: ${goal || 'improving readability and maintainability'}\n\n${code}\n\nProvide the refactored code with explanations of the changes made.`

    const result = await aiService.chatWithAI(prompt, req.user!.id, `Code refactoring request for ${language || 'unknown language'}`)

    res.json({
      success: true,
      message: 'Code refactoring completed',
      data: {
        refactoredCode: result.response,
        tokens: result.tokens,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const getCodeSuggestions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { code, language, context } = req.body

    if (!code) {
      throw new CustomError('Code is required', 400)
    }

    const prompt = `Provide suggestions for improving this ${language || 'code'}:\n\n${code}\n\n${context ? `Context: ${context}\n\n` : ''}Focus on best practices, performance, security, and maintainability.`

    const result = await aiService.chatWithAI(prompt, req.user!.id, `Code suggestions request for ${language || 'unknown language'}`)

    res.json({
      success: true,
      message: 'Code suggestions generated',
      data: {
        suggestions: result.response,
        tokens: result.tokens,
      },
    })
  } catch (error) {
    next(error)
  }
}

