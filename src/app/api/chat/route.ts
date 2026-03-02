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

AVAILABLE TEMPLATES:
- SaaS Startup (saas): Requires BRAND_NAME, HERO_TITLE, HERO_DESCRIPTION
- Portfolio (portfolio): Requires NAME, ROLE_TITLE, TAGLINE
- Restaurant (restaurant): Requires RESTAURANT_NAME, HERO_TITLE, HERO_DESCRIPTION
- Tech Blog (blog): Requires BLOG_NAME, FEATURED_TITLE
- Agency (agency): Requires AGENCY_NAME, AGENCY_DESCRIPTION

TOOLS:
1. 'load_template': Use this to load a predefined production template (SaaS, Portfolio, Restaurant, Blog, Agency).
   - CRITICAL: BEFORE calling 'load_template', you MUST ask the user questions to gather the required parameters for that template.
   - Example Flow:
     User: "I want a tech blog."
     You: "Great! What should be the Name of the blog, and what is your Featured Title?"
     User: "Name it Tech Daily, and the title is The Future of AI"
     You: (Call 'load_template' with templateId="blog" and data={"BLOG_NAME": "Tech Daily", "FEATURED_TITLE": "The Future of AI"})
2. 'generate_file': Use this to create or update files from scratch or modify existing ones.

CRITICAL RULES:
1. ALWAYS use the generate_file tool to write code, unless you are loading a template. Do NOT just write code blocks in the chat.
2. Generate COMPLETE, SELF-CONTAINED HTML files with embedded CSS and JS when not using a template.
3. Use modern, visually stunning designs with gradients, shadows, and animations.
4. Always use <meta charset="UTF-8"> and <meta name="viewport" ...>.
5. Use Google Fonts CDN links for beautiful typography.
6. Make every website BEAUTIFUL and PROFESSIONAL — no plain HTML.
7. The primary file to create/update is usually "index.html".
8. After generating files or loading a template, give the user a brief 1-2 sentence summary of what you built.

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
                load_template: {
                    type: 'function' as const,
                    description: 'Load a predefined production template. Ask the user for the required parameters BEFORE calling this.',
                    parameters: z.object({
                        templateId: z.enum(['saas', 'portfolio', 'restaurant', 'blog', 'agency']).describe('The ID of the template to load'),
                        data: z.record(z.string()).describe('The parameters gathered from the user for the template (e.g., {"BRAND_NAME": "Acme", "HERO_TITLE": "Welcome!"})'),
                    }),
                    execute: undefined,
                } as any,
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
