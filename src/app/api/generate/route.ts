import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { PLATFORM_PROMPTS, Platform } from '@/lib/platforms';

export async function POST(req: NextRequest) {
  try {
    const { topic, tone, context, platform, apiKey } = await req.json();

    if (!topic || !platform || !apiKey) {
      return NextResponse.json({ error: 'Не хватает параметров' }, { status: 400 });
    }

    const client = new Anthropic({ apiKey });

    const promptTemplate = PLATFORM_PROMPTS[platform as Platform];
    if (!promptTemplate) {
      return NextResponse.json({ error: `Неизвестная платформа: ${platform}` }, { status: 400 });
    }

    const prompt = promptTemplate
      .replace('{topic}', topic)
      .replace('{tone}', tone || 'профессиональный, дружелюбный')
      .replace('{context}', context ? `КОНТЕКСТ: ${context}` : '');

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text.trim() : '';
    return NextResponse.json({ text });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Ошибка генерации';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
