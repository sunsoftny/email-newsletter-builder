import { NextResponse } from 'next/server';
import { openai } from '@/lib/openai';

export async function POST(req: Request) {
  try {
    const { mode, context, prompt } = await req.json();

    const systemPrompt = `You are an expert copywriter for email newsletters.
    Mode: ${mode}
    
    Context:
    The user wants to modify the following text:
    "${context}"
    
    User Instruction:
    ${prompt || 'Improve the text based on the mode.'}
    
    Return ONLY the new text. No quotes (unless part of the text), no explanations.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt }
      ]
    });

    const text = response.choices[0].message.content;

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error('Text generation error:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to generate text' },
      { status: 500 }
    );
  }
}
