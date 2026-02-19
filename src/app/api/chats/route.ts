import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/auth';

export async function GET() {
    try {
        const session = await auth();

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Find user by email to get ID
        const user = await db.user.findUnique({ where: { email: session.user.email } });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const chats = await db.chat.findMany({
            where: {
                userId: user.id
            },
            orderBy: {
                createdAt: 'desc',
            },
            include: {
                messages: {
                    take: 1, // Preview first message
                    orderBy: { createdAt: 'asc' }
                }
            }
        });
        return NextResponse.json(chats);
    } catch (error) {
        console.error('Failed to fetch chats:', error);
        return NextResponse.json({ error: 'Failed to fetch chats' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await auth();

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get User ID from DB
        const dbUser = await db.user.findUnique({
            where: { email: session.user.email }
        });

        if (!dbUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const { title } = await req.json();
        const chat = await db.chat.create({
            data: {
                title: title || 'New Project',
                userId: dbUser.id,
            }
        });
        return NextResponse.json(chat);
    } catch (error) {
        console.error('Failed to create chat:', error);
        return NextResponse.json({ error: 'Failed to create chat' }, { status: 500 });
    }
}
