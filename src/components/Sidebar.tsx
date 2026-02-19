import { useRef, useState, useEffect } from 'react';
import React from 'react';
import {
    MessageSquare,
    LayoutTemplate,
    Search,
    Settings,
    Plus,
    Sidebar as SidebarIcon,
    ShoppingBag,
    LogOut,
    User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useBuilderStore } from '@/store/builderStore';
import { signOut } from "next-auth/react" // Client-side signout
import Link from 'next/link';

export function Sidebar() {
    // ... existing hooks ...
    const {
        currentChat,
        setCurrentChat,
        createNewChat,
        collapsed,
        setCollapsed
    } = useBuilderStore();

    // Add state for chats and loading
    const [chats, setChats] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<any>(null);

    // ... useEffect ...
    useEffect(() => {
        const init = async () => {
            try {
                // Fetch User
                const sessionRes = await fetch('/api/auth/session');
                const session = await sessionRes.json();
                setUser(session?.user);

                // Fetch Chats
                if (session?.user) {
                    const res = await fetch('/api/chats');
                    if (res.ok) {
                        const data = await res.json();
                        setChats(data);
                    }
                }
            } catch (error) {
                console.error('Failed to init sidebar', error);
            } finally {
                setIsLoading(false);
            }
        };

        init();
    }, []);

    // ... helpers ...
    const groupedChats = chats.reduce((groups: any, chat: any) => {
        const date = new Date(chat.createdAt);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 3600 * 24));

        let label = 'Older';
        if (diffDays === 0) label = 'Today';
        else if (diffDays === 1) label = 'Yesterday';
        else if (diffDays <= 7) label = 'Previous 7 Days';

        if (!groups[label]) groups[label] = [];
        groups[label].push(chat);
        return groups;
    }, {});

    const historyGroups = Object.entries(groupedChats).map(([label, items]) => ({
        label,
        items: items as any[]
    }));

    return (
        <div className={cn(
            "flex flex-col border-r border-primary/10 bg-card/80 backdrop-blur-md transition-all duration-300",
            collapsed ? "w-14 items-center" : "w-[260px]"
        )}>
            {/* ... Header ... */}
            <div className={cn("flex items-center h-14 px-3", collapsed ? "justify-center" : "justify-between")}>
                {!collapsed && (
                    <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground">
                        <Plus className="w-4 h-4" />
                        <span>New Chat</span>
                        <span className="ml-auto text-xs opacity-50">⌘K</span>
                    </Button>
                )}
                {collapsed && (
                    <Button variant="ghost" size="icon" onClick={() => setCollapsed(false)}>
                        <Plus className="w-4 h-4" />
                    </Button>
                )}
                {!collapsed && (
                    <Button variant="ghost" size="icon" onClick={() => setCollapsed(true)} className="ml-2 shrink-0 text-muted-foreground">
                        <SidebarIcon className="w-4 h-4" />
                    </Button>
                )}
            </div>

            {/* Nav Items */}
            <div className="flex flex-col gap-1 p-2">
                <NavItem icon={<MessageSquare className="w-4 h-4" />} label="Chats" active collapsed={collapsed} />
                <NavItem icon={<LayoutTemplate className="w-4 h-4" />} label="Templates" collapsed={collapsed} />
                <NavItem icon={<ShoppingBag className="w-4 h-4" />} label="Projects" collapsed={collapsed} />
            </div>

            {/* Search */}
            <div className="px-3 mt-2">
                {!collapsed ? (
                    <div className="relative group">
                        <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-foreground transition-colors" />
                        <input
                            placeholder="Search..."
                            className="w-full bg-background border border-border rounded-md py-2 pl-9 pr-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-all placeholder:text-muted-foreground/50"
                        />
                    </div>
                ) : (
                    <Button variant="ghost" size="icon" className="w-9 h-9">
                        <Search className="w-4 h-4" />
                    </Button>
                )}
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto p-2 mt-2 gap-1 flex flex-col">
                {!collapsed && (
                    <>
                        {isLoading ? (
                            <div className="px-2 text-xs text-muted-foreground">Loading chats...</div>
                        ) : chats.length === 0 ? (
                            <div className="px-2 text-xs text-muted-foreground">No chats found.</div>
                        ) : (
                            historyGroups.map((group, index) => (
                                <React.Fragment key={group.label}>
                                    <div className="px-2 text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-wider mb-2 mt-2">
                                        {group.label}
                                    </div>
                                    {group.items.map((chat) => (
                                        <HistoryItem
                                            key={chat.id}
                                            title={chat.title}
                                            time={new Date(chat.createdAt).toLocaleDateString()}
                                            active={currentChat?.id === chat.id}
                                        />
                                    ))}
                                </React.Fragment>
                            ))
                        )}
                    </>
                )}
            </div>

            {/* Footer */}
            <div className="p-2 border-t border-border mt-auto flex items-center justify-between gap-2">
                <div className={cn("flex items-center gap-2 overflow-hidden", collapsed ? " justify-center w-full" : "flex-1")}>
                    {user ? (
                        <>
                            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                {user.name?.[0] || "U"}
                            </div>
                            {!collapsed && (
                                <div className="text-xs truncate">
                                    <div className="font-medium text-foreground truncate">{user.name}</div>
                                    <div className="text-[10px] text-muted-foreground truncate">{user.email}</div>
                                </div>
                            )}
                        </>
                    ) : (
                        <Link href="/login" className="w-full">
                            <Button size="sm" variant="outline" className="w-full gap-2">
                                <User className="w-4 h-4" />
                                {!collapsed && "Sign In"}
                            </Button>
                        </Link>
                    )}
                </div>
                {!collapsed && user && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-red-400"
                        onClick={() => signOut()}
                        title="Sign Out"
                    >
                        <LogOut className="w-4 h-4" />
                    </Button>
                )}
            </div>
        </div>
    );
}

function NavItem({ icon, label, active, collapsed }: { icon: React.ReactNode, label: string, active?: boolean, collapsed?: boolean }) {
    if (collapsed) {
        return (
            <Button variant={active ? "secondary" : "ghost"} size="icon" className="w-9 h-9" title={label}>
                {icon}
            </Button>
        )
    }
    return (
        <Button variant={active ? "secondary" : "ghost"} size="sm" className="justify-start gap-2 w-full">
            {icon}
            <span>{label}</span>
        </Button>
    )
}

function HistoryItem({ title, time, active }: { title: string, time: string, active?: boolean }) {
    return (
        <button className={cn(
            "flex flex-col items-start px-3 py-2.5 rounded-md transition-all text-left group w-full border border-transparent",
            active
                ? "bg-primary/10 text-primary border-primary/20 shadow-[0_0_10px_rgba(6,182,212,0.1)]"
                : "hover:bg-muted/50 text-muted-foreground hover:text-foreground border-transparent"
        )}>
            <span className={cn("text-sm font-medium w-full truncate", active ? "text-foreground" : "")}>{title}</span>
            <span className="text-xs text-muted-foreground/60">{time}</span>
        </button>
    )
}
