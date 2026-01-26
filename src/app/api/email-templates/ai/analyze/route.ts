import { NextResponse } from 'next/server';
import { openai } from '@/lib/openai';

export async function POST(req: Request) {
  try {
    const { data, html } = await req.json();

    const systemPrompt = `You are an expert email marketing analyst.
    Analyze the provided newsletter content (JSON structure or HTML) and provide:
    1. A spam score (0-10, where 10 is high spam risk).
    2. 3-5 engaging subject line suggestions.
    
    Response format (JSON):
    {
        "spamScore": number,
        "subjectLines": string[]
    }
    `;

    const userContent = JSON.stringify(data).substring(0, 5000); // Truncate to save tokens if huge

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Analyze this newsletter data: ${userContent}` }
      ],
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No analysis generated");
    }

    const result = JSON.parse(content);
    return NextResponse.json(result);

  } catch (error: any) {
    console.error('Analysis generation error:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to analyze newsletter' },
      { status: 500 }
    );
  }
}
