import OpenAI from 'openai'
import { PrismaClient } from '@prisma/client'
import { AIRequestType } from '@prisma/client'

const prisma = new PrismaClient()

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

interface CodeGenerationRequest {
  prompt: string
  language: string
  framework?: string
  context?: string
  projectId?: string
  userId: string
}

interface CodeReviewRequest {
  code: string
  language: string
  focus?: string[]
  projectId?: string
  userId: string
}

interface OptimizationRequest {
  code: string
  language: string
  metrics?: string[]
  projectId?: string
  userId: string
}

interface TestGenerationRequest {
  code: string
  language: string
  testFramework?: string
  projectId?: string
  userId: string
}

class AIService {
  private async logRequest(
    type: AIRequestType,
    prompt: string,
    response: string,
    tokens: number,
    userId: string,
    projectId?: string
  ) {
    await prisma.aIRequest.create({
      data: {
        type,
        prompt,
        response,
        tokens,
        userId,
        projectId,
        cost: this.calculateCost(tokens),
      },
    })
  }

  private calculateCost(tokens: number): number {
    // GPT-4 pricing: $0.03 per 1K input tokens, $0.06 per 1K output tokens
    // This is a simplified calculation
    const inputTokens = tokens * 0.6 // Assume 60% input tokens
    const outputTokens = tokens * 0.4 // Assume 40% output tokens
    return (inputTokens / 1000) * 0.03 + (outputTokens / 1000) * 0.06
  }

  async generateCode(request: CodeGenerationRequest): Promise<{
    code: string
    explanation: string
    suggestions: string[]
    tokens: number
  }> {
    const systemPrompt = `You are an expert software engineer. Generate high-quality, production-ready code based on the user's requirements. 

Guidelines:
- Write clean, readable, and well-documented code
- Follow best practices for the specified language and framework
- Include proper error handling
- Add meaningful comments
- Consider security implications
- Optimize for performance where appropriate

Language: ${request.language}
Framework: ${request.framework || 'None specified'}
${request.context ? `Context: ${request.context}` : ''}`

    const userPrompt = `Generate code for: ${request.prompt}`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.1,
      max_tokens: 2000,
    })

    const response = completion.choices[0].message.content || ''
    const tokens = completion.usage?.total_tokens || 0

    // Parse the response to extract code, explanation, and suggestions
    const codeMatch = response.match(/```[\s\S]*?```/g)
    const code = codeMatch ? codeMatch[0].replace(/```\w*\n?/, '').replace(/```$/, '') : response

    // Extract explanation and suggestions
    const explanationMatch = response.match(/Explanation:([\s\S]*?)(?=Suggestions:|$)/i)
    const explanation = explanationMatch ? explanationMatch[1].trim() : ''

    const suggestionsMatch = response.match(/Suggestions:([\s\S]*?)$/i)
    const suggestions = suggestionsMatch 
      ? suggestionsMatch[1].split('\n').filter(s => s.trim()).map(s => s.replace(/^[-*]\s*/, '').trim())
      : []

    await this.logRequest(
      AIRequestType.CODE_GENERATION,
      request.prompt,
      response,
      tokens,
      request.userId,
      request.projectId
    )

    return { code, explanation, suggestions, tokens }
  }

  async reviewCode(request: CodeReviewRequest): Promise<{
    issues: Array<{
      type: 'error' | 'warning' | 'suggestion'
      line: number
      message: string
      severity: 'high' | 'medium' | 'low'
    }>
    score: number
    summary: string
    suggestions: string[]
    tokens: number
  }> {
    const systemPrompt = `You are an expert code reviewer. Analyze the provided code and provide a comprehensive review focusing on:

${request.focus ? `Focus areas: ${request.focus.join(', ')}` : ''}

Review criteria:
- Code quality and readability
- Performance optimization opportunities
- Security vulnerabilities
- Best practices adherence
- Error handling
- Testing coverage
- Documentation quality
- Maintainability

Provide specific line-by-line feedback with severity levels.`

    const userPrompt = `Review this ${request.language} code:

\`\`\`${request.language}
${request.code}
\`\`\``

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.1,
      max_tokens: 2000,
    })

    const response = completion.choices[0].message.content || ''
    const tokens = completion.usage?.total_tokens || 0

    // Parse the response to extract structured feedback
    const issues: any[] = []
    const summaryMatch = response.match(/Summary:([\s\S]*?)(?=Issues:|$)/i)
    const summary = summaryMatch ? summaryMatch[1].trim() : ''

    // Extract issues with line numbers
    const issueMatches = response.match(/Line \d+:.*?(?=Line \d+:|$)/gs)
    if (issueMatches) {
      issueMatches.forEach(match => {
        const lineMatch = match.match(/Line (\d+):/)
        const severityMatch = match.match(/(high|medium|low)/i)
        const typeMatch = match.match(/(error|warning|suggestion)/i)
        
        if (lineMatch) {
          issues.push({
            line: parseInt(lineMatch[1]),
            message: match.replace(/Line \d+:\s*/, '').trim(),
            severity: severityMatch ? severityMatch[1].toLowerCase() : 'medium',
            type: typeMatch ? typeMatch[1].toLowerCase() : 'suggestion',
          })
        }
      })
    }

    // Calculate score based on issues
    const highIssues = issues.filter(i => i.severity === 'high').length
    const mediumIssues = issues.filter(i => i.severity === 'medium').length
    const lowIssues = issues.filter(i => i.severity === 'low').length
    
    const score = Math.max(0, 100 - (highIssues * 20 + mediumIssues * 10 + lowIssues * 5))

    await this.logRequest(
      AIRequestType.CODE_REVIEW,
      `Code review for ${request.language} code`,
      response,
      tokens,
      request.userId,
      request.projectId
    )

    return {
      issues,
      score,
      summary,
      suggestions: [],
      tokens,
    }
  }

  async optimizeCode(request: OptimizationRequest): Promise<{
    optimizedCode: string
    improvements: Array<{
      type: string
      description: string
      impact: string
    }>
    metrics: {
      performance: string
      memory: string
      readability: string
    }
    tokens: number
  }> {
    const systemPrompt = `You are a performance optimization expert. Analyze and optimize the provided code for:

${request.metrics ? `Metrics: ${request.metrics.join(', ')}` : 'Performance, memory usage, and readability'}

Focus on:
- Algorithm efficiency
- Memory optimization
- Code structure improvements
- Best practices implementation
- Performance bottlenecks
- Readability enhancements

Provide the optimized code with detailed explanations of improvements.`

    const userPrompt = `Optimize this ${request.language} code:

\`\`\`${request.language}
${request.code}
\`\`\``

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.1,
      max_tokens: 2000,
    })

    const response = completion.choices[0].message.content || ''
    const tokens = completion.usage?.total_tokens || 0

    // Parse the response
    const codeMatch = response.match(/```[\s\S]*?```/g)
    const optimizedCode = codeMatch ? codeMatch[0].replace(/```\w*\n?/, '').replace(/```$/, '') : ''

    const improvements: any[] = []
    const improvementMatches = response.match(/Improvement \d+:([\s\S]*?)(?=Improvement \d+:|$)/g)
    if (improvementMatches) {
      improvementMatches.forEach(match => {
        const typeMatch = match.match(/Type: (.*?)(?=Description:|$)/i)
        const descMatch = match.match(/Description: (.*?)(?=Impact:|$)/i)
        const impactMatch = match.match(/Impact: (.*?)$/i)
        
        improvements.push({
          type: typeMatch ? typeMatch[1].trim() : 'General',
          description: descMatch ? descMatch[1].trim() : match.trim(),
          impact: impactMatch ? impactMatch[1].trim() : 'Improved',
        })
      })
    }

    await this.logRequest(
      AIRequestType.OPTIMIZATION,
      `Code optimization for ${request.language}`,
      response,
      tokens,
      request.userId,
      request.projectId
    )

    return {
      optimizedCode,
      improvements,
      metrics: {
        performance: 'Improved',
        memory: 'Optimized',
        readability: 'Enhanced',
      },
      tokens,
    }
  }

  async generateTests(request: TestGenerationRequest): Promise<{
    tests: string
    coverage: string
    testTypes: string[]
    tokens: number
  }> {
    const systemPrompt = `You are a testing expert. Generate comprehensive test cases for the provided code.

Framework: ${request.testFramework || 'Default for the language'}

Requirements:
- Unit tests for all functions/methods
- Edge case testing
- Error handling tests
- Integration tests where appropriate
- Mock external dependencies
- Clear test descriptions
- Good test coverage

Focus on:
- Test completeness
- Test readability
- Proper assertions
- Test isolation
- Performance testing where relevant`

    const userPrompt = `Generate tests for this ${request.language} code:

\`\`\`${request.language}
${request.code}
\`\`\``

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.1,
      max_tokens: 2000,
    })

    const response = completion.choices[0].message.content || ''
    const tokens = completion.usage?.total_tokens || 0

    const codeMatch = response.match(/```[\s\S]*?```/g)
    const tests = codeMatch ? codeMatch[0].replace(/```\w*\n?/, '').replace(/```$/, '') : response

    const coverageMatch = response.match(/Coverage: (.*?)(?=\n|$)/i)
    const coverage = coverageMatch ? coverageMatch[1].trim() : 'Comprehensive'

    const testTypesMatch = response.match(/Test Types: (.*?)(?=\n|$)/i)
    const testTypes = testTypesMatch 
      ? testTypesMatch[1].split(',').map(t => t.trim())
      : ['Unit', 'Integration']

    await this.logRequest(
      AIRequestType.TEST_GENERATION,
      `Test generation for ${request.language}`,
      response,
      tokens,
      request.userId,
      request.projectId
    )

    return {
      tests,
      coverage,
      testTypes,
      tokens,
    }
  }

  async chatWithAI(prompt: string, userId: string, context?: string): Promise<{
    response: string
    tokens: number
  }> {
    const systemPrompt = `You are CodeCollab AI Assistant, an expert programming assistant. Help users with:

- Code generation and optimization
- Debugging and troubleshooting
- Best practices and patterns
- Architecture and design decisions
- Learning and explanations
- Project planning and management

Be helpful, accurate, and provide practical solutions. Always consider the user's context and requirements.

${context ? `Context: ${context}` : ''}`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    })

    const response = completion.choices[0].message.content || ''
    const tokens = completion.usage?.total_tokens || 0

    await this.logRequest(
      AIRequestType.CODE_GENERATION, // Using as general chat
      prompt,
      response,
      tokens,
      userId
    )

    return { response, tokens }
  }
}

export const aiService = new AIService()

