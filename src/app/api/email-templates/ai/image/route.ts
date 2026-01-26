import { NextResponse } from 'next/server';
import { openai } from '@/lib/openai';

export async function POST(req: Request) {
    try {
        const { prompt } = await req.json();

        if (!prompt) {
            return NextResponse.json({ message: 'Prompt is required' }, { status: 400 });
        }

        const response = await openai.images.generate({
            model: "dall-e-3",
            prompt: prompt,
            n: 1,
            size: "1024x1024",
        });

        if (!response.data || response.data.length === 0 || !response.data[0].url) {
            throw new Error('No image URL received from OpenAI');
        }

        const url = response.data[0].url;
        // TODO: Upload 'url' to S3 and return the permanent URL.
        // For now, we return the OpenAI temporary URL.

        return NextResponse.json({ url });
    } catch (error: any) {
        console.error('Image generation error:', error);
        return NextResponse.json(
            { message: error.message || 'Failed to generate image' },
            { status: 500 }
        );
    }
}
