import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { prompt, language, framework } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Construct the system prompt based on language and framework
    const systemPrompt = `你是一个专业的${language}开发专家${framework ? `，特别擅长${framework}框架` : ''}。
请根据用户的需求生成高质量的代码，要求：
1. 代码结构清晰，注释详细
2. 遵循最佳实践和编码规范
3. 包含错误处理和边界情况
4. 代码可以直接运行
5. 使用中文注释

只返回代码，不要包含其他解释文字。`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const generatedCode = completion.choices[0]?.message?.content;

    if (!generatedCode) {
      throw new Error('No code generated');
    }

    return NextResponse.json({
      code: generatedCode,
      language,
      framework,
      usage: completion.usage,
    });
  } catch (error) {
    console.error('Code generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate code' },
      { status: 500 }
    );
  }
}

