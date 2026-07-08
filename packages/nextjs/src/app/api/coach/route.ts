import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

type CoachRequest = {
  summary?: Record<string, unknown>;
  recentEvents?: Array<Record<string, unknown>>;
};

export async function POST(request: Request) {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'DEEPSEEK_API_KEY is not configured' },
      { status: 503 },
    );
  }

  let payload: CoachRequest;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const summary = payload.summary || {};
  const recentEvents = Array.isArray(payload.recentEvents) ? payload.recentEvents.slice(-6) : [];

  const prompt = [
    '你是 Wake Up on BOT Chain 的早起习惯教练。',
    '你只能基于给定的链上挑战摘要和事件历史给建议，不要假装知道用户没有提供的数据。',
    '输出中文，80 字以内，具体、克制、非鸡汤。',
    '如果用户错过窗口，建议重启并微调目标时间；如果快完成，建议保持稳定；如果没有历史，建议从小额和现实可达时间开始。',
    '',
    `链上摘要: ${JSON.stringify(summary)}`,
    `最近事件: ${JSON.stringify(recentEvents)}`,
  ].join('\n');

  try {
    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'You generate concise Chinese coaching advice for a blockchain habit commitment app.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 180,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `DeepSeek request failed: ${response.status}`, detail: errorText.slice(0, 300) },
        { status: 502 },
      );
    }

    const data = await response.json();
    const advice = data?.choices?.[0]?.message?.content;

    if (!advice || typeof advice !== 'string') {
      return NextResponse.json({ error: 'DeepSeek response did not include advice' }, { status: 502 });
    }

    return NextResponse.json({ advice: advice.trim() });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'DeepSeek request failed' },
      { status: 502 },
    );
  }
}
