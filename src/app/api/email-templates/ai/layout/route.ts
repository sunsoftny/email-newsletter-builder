import { NextResponse } from 'next/server';
import { openai } from '@/lib/openai';
import { EditorState } from '@/lib/types';

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ message: 'Prompt is required' }, { status: 400 });
    }

    const systemPrompt = `You are an expert email newsletter designer.
    Generate a JSON structure for an email newsletter based on the user's description.
    The output must strictly follow the 'EditorState' interface.
    
    Interface Definitions:
    
    type ElementType = 'text' | 'image' | 'button' | 'divider' | 'social' | 'spacer' | 'columns' | 'columns-3' | 'section' | 'product' | 'video' | 'countdown' | 'html';

    interface EditorElement {
        id: string;
        type: ElementType;
        content: {
            text?: string;
            url?: string;
            alt?: string;
            label?: string;
            html?: string;
            imageUrl?: string;
            socialLinks?: { network: string; url: string }[];
            columns?: { id: string; elements: EditorElement[] }[]; // recursive for columns
        };
        style: {
            padding?: string;
            margin?: string;
            backgroundColor?: string;
            color?: string;
            fontSize?: string;
            textAlign?: 'left' | 'center' | 'right';
            width?: string;
            // add other common css styles as needed
        };
    }

    interface EditorState {
        elements: EditorElement[];
        canvasSettings: {
            width: number;
            backgroundColor: string;
            fontFamily: string;
            textColor?: string;
            linkColor?: string;
            lineHeight?: string;
        };
        selectedElementId: null;
        history: { past: [], future: [] };
    }
    
    Rules:
    1. Respond ONLY with the JSON. No markdown, no "here is the code".
    2. Generate valid UUIDs for all 'id' fields (you can use placeholders/mocks if needed but they must be strings).
    3. Ensure 'canvasSettings' is populated.
            canvasSettings: {
            width: 600,
            backgroundColor: '#ffffff',
            fontFamily: 'Arial',
            textColor: '#000000',
            linkColor: '#007bff',
            lineHeight: '1.5',
        }
    4. For images, use placeholder URLs like 'https://placehold.co/600x200'.
    5. Make the design look professional and aligned with the prompt.
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('No content received from OpenAI');
    }

    const layoutData = JSON.parse(content) as EditorState;

    // Ensure history and selection are clean (OpenAI might allow hallucination there)
    layoutData.history = { past: [], future: [] };
    layoutData.selectedElementId = null;

    // Validate critical fields to prevent crash
    if (!layoutData.canvasSettings) {
      layoutData.canvasSettings = {
        width: 600,
        backgroundColor: '#ffffff',
        fontFamily: 'Arial, sans-serif',
        textColor: '#000000',
        linkColor: '#007bff',
        lineHeight: '1.5',
      };
    }

    return NextResponse.json({ layout: layoutData });

  } catch (error: any) {
    console.error('Layout generation error:', error);
    return NextResponse.json(
      { message: error.message || 'Failed to generate layout' },
      { status: 500 }
    );
  }
}
