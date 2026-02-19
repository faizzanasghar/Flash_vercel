'use client';

import React from 'react';
import { useBuilderStore, StoredChat } from '@/store/builderStore';
import { FolderOpen, MessageSquare, Trash2, ArrowRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ProjectsPanel() {
    const { chats, loadChat, deleteChat, createNewChat, currentChatId } = useBuilderStore();

    if (chats.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-zinc-950/50">
                <FolderOpen className="w-12 h-12 text-muted-foreground/20 mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Projects Yet</h3>
                <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                    Start a new chat and build something amazing. Your projects will appear here.
                </p>
                <Button onClick={createNewChat} className="gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold">
                    <Plus className="w-4 h-4" />
                    Start Building
                </Button>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col bg-zinc-950/50 overflow-hidden">
            <div className="p-6 border-b border-white/5 shrink-0">
                <h2 className="text-xl font-bold text-white mb-1">Your Projects</h2>
                <p className="text-sm text-muted-foreground">{chats.length} saved project{chats.length !== 1 ? 's' : ''}</p>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
                <div className="grid gap-3">
                    {chats.map((chat) => (
                        <ProjectCard
                            key={chat.id}
                            chat={chat}
                            active={currentChatId === chat.id}
                            onOpen={() => loadChat(chat.id)}
                            onDelete={() => deleteChat(chat.id)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

function ProjectCard({
    chat, active, onOpen, onDelete
}: {
    chat: StoredChat;
    active: boolean;
    onOpen: () => void;
    onDelete: () => void;
}) {
    const firstMessage = chat.messages.find(m => m.role === 'user');
    const fileCount = Object.keys(chat.files || {}).length;
    const date = new Date(chat.createdAt).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
    });

    return (
        <div className={cn(
            'group flex flex-col gap-3 p-4 rounded-xl border bg-zinc-900/50 hover:bg-zinc-900 transition-all cursor-pointer',
            active ? 'border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.1)]' : 'border-white/5 hover:border-white/10'
        )} onClick={onOpen}>
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                    <div className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                        active ? 'bg-cyan-500/20 text-cyan-400' : 'bg-zinc-800 text-muted-foreground'
                    )}>
                        <FolderOpen className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="font-semibold text-sm text-white truncate">{chat.title}</h3>
                        <p className="text-[11px] text-muted-foreground/60">{date}</p>
                    </div>
                </div>
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(); }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-all shrink-0"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
            </div>

            {firstMessage && (
                <p className="text-xs text-muted-foreground/70 line-clamp-2 leading-relaxed">
                    {firstMessage.content}
                </p>
            )}

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-[11px] text-muted-foreground/50">
                    <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {chat.messages.length} message{chat.messages.length !== 1 ? 's' : ''}
                    </span>
                    {fileCount > 0 && (
                        <span>{fileCount} file{fileCount !== 1 ? 's' : ''}</span>
                    )}
                </div>
                <div className="flex items-center gap-1 text-[11px] text-cyan-400/60 group-hover:text-cyan-400 transition-colors">
                    Open <ArrowRight className="w-3 h-3" />
                </div>
            </div>
        </div>
    );
}
