import { streamText, stepCountIs } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(req: Request) {
    try {
        const { messages, files } = await req.json();

        // Create a context string from current files
        const fileContext = Object.entries(files || {}).map(([path, file]: [string, any]) => {
            return `--- ${path} ---\n${file.code}\n`;
        }).join('\n');

        const result = streamText({
            model: google('gemini-2.0-flash'),
            system: `You are FLASH, an expert Frontend Web Developer and UI Designer.

GOAL:
Help the user build and modify a beautiful HTML/CSS/JS website.
You have access to the current file structure and content.

TOOLS:
You have a 'generate_file' tool. Use it to Create or Update files.
ALWAYS use the generate_file tool to write code. Do NOT just write code blocks in the chat.

CRITICAL RULES:
1. Generate COMPLETE, SELF-CONTAINED HTML files with embedded CSS and JS.
2. Use modern, visually stunning designs with gradients, shadows, and animations.
3. Always use <meta charset="UTF-8"> and <meta name="viewport" ...>.
4. Use Google Fonts CDN links for beautiful typography.
5. Make every website BEAUTIFUL and PROFESSIONAL — no plain HTML.
6. The primary file to create/update is usually "index.html".
7. After generating files, give the user a brief 1-2 sentence summary of what you built.

STYLE GUIDELINES:
- Use dark themes with vibrant accent colors (cyan, purple, blue gradients)
- Smooth CSS animations and hover effects
- Modern layout: flexbox/grid
- Responsive mobile-first design

CURRENT FILES CONTEXT:
${fileContext || 'No files yet — this is a fresh project.'}
`,
            messages,
            tools: {
                generate_file: {
                    type: 'function' as const,
                    description: 'Create or update a file with the given content. Always use this to write code.',
                    parameters: z.object({
                        path: z.string().describe('The file path, e.g., "index.html" or "styles.css"'),
                        content: z.string().describe('The complete content of the file'),
                    }),
                    execute: undefined,
                } as any,
            },
            stopWhen: stepCountIs(3),
        });

        return result.toUIMessageStreamResponse();
    } catch (error: any) {
        console.error('Chat API error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to process request' },
            { status: 500 }
        );
    }
}
