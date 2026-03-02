'use client';

import React, { useMemo, useState } from 'react';
import {
    MessageSquare,
    LayoutTemplate,
    FolderOpen,
    Search,
    Plus,
    PanelLeftClose,
    PanelLeft,
    Trash2,
    Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useBuilderStore, StoredChat } from '@/store/builderStore';

export function Sidebar() {
    const {
        collapsed,
        setCollapsed,
        activeView,
        setActiveView,
        searchQuery,
        setSearchQuery,
        chats,
        currentChatId,
        createNewChat,
        loadChat,
        deleteChat,
    } = useBuilderStore();

    const filteredChats = useMemo(() => {
        if (!searchQuery?.trim()) return chats;
        return chats.filter((c) =>
            c.title.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [chats, searchQuery]);

    const groupedChats = useMemo(() => {
        const now = new Date();
        const groups: { label: string; items: StoredChat[] }[] = [
            { label: 'Today', items: [] },
            { label: 'Yesterday', items: [] },
            { label: 'Previous 7 Days', items: [] },
            { label: 'Older', items: [] },
        ];
        filteredChats.forEach((chat) => {
            const date = new Date(chat.createdAt);
            const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 3600 * 24));
            if (diff === 0) groups[0].items.push(chat);
            else if (diff === 1) groups[1].items.push(chat);
            else if (diff <= 7) groups[2].items.push(chat);
            else groups[3].items.push(chat);
        });
        return groups.filter((g) => g.items.length > 0);
    }, [filteredChats]);

    return (
        <div className={cn(
            'flex flex-col border-r border-white/5 bg-zinc-950/80 backdrop-blur-md transition-all duration-300 shrink-0',
            collapsed ? 'w-14 items-center' : 'w-[260px]'
        )}>
            {/* Header */}
            <div className={cn('flex items-center h-14 px-2 gap-1', collapsed ? 'justify-center flex-col gap-0' : 'justify-between')}>
                {!collapsed && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="flex-1 justify-start gap-2 text-muted-foreground hover:text-foreground hover:bg-white/5 font-medium"
                        onClick={createNewChat}
                    >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>New Chat</span>
                        <span className="ml-auto text-[10px] opacity-40 font-mono">⌘K</span>
                    </Button>
                )}
                {collapsed && (
                    <Button variant="ghost" size="icon" className="w-9 h-9 text-muted-foreground hover:text-foreground" onClick={createNewChat} title="New Chat">
                        <Plus className="w-4 h-4" />
                    </Button>
                )}
                <Button
                    variant="ghost"
                    size="icon"
                    className="w-8 h-8 shrink-0 text-muted-foreground hover:text-foreground"
                    onClick={() => setCollapsed(!collapsed)}
                    title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    {collapsed ? <PanelLeft className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
                </Button>
            </div>

            {/* Nav Items */}
            <div className={cn('flex flex-col gap-0.5 px-2 pb-2', collapsed && 'items-center')}>
                <NavItem
                    icon={<MessageSquare className="w-4 h-4" />}
                    label="Chats"
                    active={activeView === 'chat'}
                    collapsed={collapsed}
                    onClick={() => setActiveView('chat')}
                />
                <NavItem
                    icon={<LayoutTemplate className="w-4 h-4" />}
                    label="Templates"
                    active={activeView === 'templates'}
                    collapsed={collapsed}
                    onClick={() => setActiveView('templates')}
                />
                <NavItem
                    icon={<FolderOpen className="w-4 h-4" />}
                    label="Projects"
                    active={activeView === 'projects'}
                    collapsed={collapsed}
                    onClick={() => setActiveView('projects')}
                />
            </div>

            {/* Search */}
            {!collapsed && (
                <div className="px-2 pb-2">
                    <div className="relative group">
                        <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-cyan-400 transition-colors" />
                        <input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search chats..."
                            className="w-full bg-white/5 border border-white/5 rounded-md py-2 pl-9 pr-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-muted-foreground/40"
                        />
                    </div>
                </div>
            )}

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto px-2 flex flex-col gap-0.5 custom-scrollbar">
                {!collapsed && activeView === 'chat' && (
                    <>
                        {chats.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-32 text-center px-4">
                                <Zap className="w-6 h-6 text-muted-foreground/30 mb-2" />
                                <p className="text-[11px] text-muted-foreground/50">No chats yet. Start building!</p>
                            </div>
                        ) : filteredChats.length === 0 ? (
                            <div className="px-2 py-4 text-xs text-muted-foreground/50 text-center">No results found.</div>
                        ) : (
                            groupedChats.map((group) => (
                                <React.Fragment key={group.label}>
                                    <div className="px-2 text-[10px] font-semibold text-muted-foreground/40 uppercase tracking-widest py-2 mt-1">
                                        {group.label}
                                    </div>
                                    {group.items.map((chat) => (
                                        <HistoryItem
                                            key={chat.id}
                                            chat={chat}
                                            active={currentChatId === chat.id}
                                            onClick={() => loadChat(chat.id)}
                                            onDelete={(e) => {
                                                e.stopPropagation();
                                                deleteChat(chat.id);
                                            }}
                                        />
                                    ))}
                                </React.Fragment>
                            ))
                        )}
                    </>
                )}
            </div>

            {/* Footer */}
            <div className="p-2 border-t border-white/5 mt-auto">
                <div className={cn(
                    'flex items-center gap-2.5 px-2 py-2 rounded-lg',
                    collapsed ? 'justify-center' : ''
                )}>
                    <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.4)]">
                        G
                    </div>
                    {!collapsed && (
                        <div className="text-xs overflow-hidden">
                            <div className="font-medium text-foreground truncate">Guest User</div>
                            <div className="text-[10px] text-muted-foreground/60">No sign-in required</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function NavItem({
    icon, label, active, collapsed, onClick
}: {
    icon: React.ReactNode;
    label: string;
    active?: boolean;
    collapsed?: boolean;
    onClick: () => void;
}) {
    if (collapsed) {
        return (
            <Button
                variant="ghost"
                size="icon"
                className={cn(
                    'w-9 h-9',
                    active ? 'bg-cyan-500/15 text-cyan-400' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                )}
                title={label}
                onClick={onClick}
            >
                {icon}
            </Button>
        );
    }
    return (
        <button
            onClick={onClick}
            className={cn(
                'flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm font-medium transition-all',
                active
                    ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent'
            )}
        >
            {icon}
            <span>{label}</span>
        </button>
    );
}

function HistoryItem({
    chat, active, onClick, onDelete
}: {
    chat: StoredChat;
    active: boolean;
    onClick: () => void;
    onDelete: (e: React.MouseEvent) => void;
}) {
    const [hovered, setHovered] = useState(false);

    return (
        <button
            className={cn(
                'flex items-center gap-2 w-full px-3 py-2.5 rounded-lg transition-all text-left group border',
                active
                    ? 'bg-cyan-500/10 text-foreground border-cyan-500/20'
                    : 'hover:bg-white/5 text-muted-foreground hover:text-foreground border-transparent'
            )}
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <span className="flex-1 text-xs truncate font-medium">{chat.title}</span>
            {hovered && (
                <span
                    role="button"
                    onClick={onDelete}
                    className="shrink-0 p-0.5 rounded text-muted-foreground hover:text-red-400 transition-colors"
                >
                    <Trash2 className="w-3 h-3" />
                </span>
            )}
        </button>
    );
}
