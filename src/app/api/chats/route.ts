import { NextResponse } from 'next/server';

// Chat history is managed client-side via localStorage.
// These endpoints are kept for compatibility but are essentially no-ops.

export async function GET() {
    // Return empty array — client uses localStorage for chat history
    return NextResponse.json([]);
}

export async function POST(req: Request) {
    try {
        const { title } = await req.json();
        // Return a new chat stub — the client will persist the full chat in localStorage
        const newChat = {
            id: crypto.randomUUID(),
            title: title || 'New Chat',
            createdAt: new Date().toISOString(),
        };
        return NextResponse.json(newChat);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create chat' }, { status: 500 });
    }
}
