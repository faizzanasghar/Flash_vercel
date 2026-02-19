import { streamText, tool } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { db } from '@/lib/db';
import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export const maxDuration = 30;

export async function POST(req: Request) {
    const { messages, files, chatId } = await req.json();
    const session = await auth();

    // transform session.user.email to userId unique lookup
    const userEmail = session?.user?.email;
    let userId: string | undefined;

    if (userEmail) {
        const user = await db.user.findUnique({ where: { email: userEmail } });
        userId = user?.id;
    }

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Create a context string from current files
    const fileContext = Object.entries(files || {}).map(([path, file]: [string, any]) => {
        return `--- ${path} ---\n${file.code}\n`;
    }).join('\n');

    // Create Chat if it doesn't exist, or get existing
    let activeChatId = chatId;
    if (!activeChatId) {
        const title = messages[0]?.content.slice(0, 50) || 'New Chat';
        const newChat = await db.chat.create({
            data: {
                userId,
                title
            }
        });
        activeChatId = newChat.id;
    }

    // Save User Message
    const lastMessage = messages[messages.length - 1];
    if (lastMessage.role === 'user') {
        await db.message.create({
            data: {
                chatId: activeChatId,
                role: 'user',
                content: lastMessage.content
            }
        });
    }

    const result = streamText({
        model: google('gemini-1.5-flash'),
        system: `You are an expert Frontend React Engineer and UI Designer named FLASH.
        
        GOAL:
        Help the user build and modify a React application.
        You have access to the current file structure and content.
        
        TOOLS:
        You have a 'generate_file' tool. Use it to Create or Update files.
        ALWAYS use the tool to write code. DO NOT just write code blocks in the chat.
        
        RULES:
        1.  Use 'export default function App()'.
        2.  Use standard HTML tags (div, button, input) styled with Tailwind.
        3.  Make it BEAUTIFUL. Use gradients, rounded corners, shadows, and spacing.
        4.  When creating a new component, also create/update the necessary imports in other files if needed.
        
        CURRENT FILES CONTEXT:
        ${fileContext}
        `,
        messages,
        tools: {
            generate_file: tool({
                description: 'Create or update a file',
                parameters: z.object({
                    path: z.string().describe('The path to the file, e.g., /components/Button.tsx'),
                    content: z.string().describe('The full content of the file'),
                }),
                execute: async ({ path, content }: { path: string, content: string }) => {
                    // Save generated file to DB
                    await db.generatedFile.create({
                        data: {
                            chatId: activeChatId,
                            path,
                            content
                        }
                    });
                    return { path, content, status: 'success' };
                },
            }),
        },
        async onFinish({ text, toolCalls, toolResults, usage, finishReason }) {
            // Save Assistant Message
            await db.message.create({
                data: {
                    chatId: activeChatId,
                    role: 'assistant',
                    content: text
                }
            });
        },
    });

    // @ts-ignore
    const response = result.toDataStreamResponse();
    response.headers.set('X-Chat-Id', activeChatId);
    return response;
}
