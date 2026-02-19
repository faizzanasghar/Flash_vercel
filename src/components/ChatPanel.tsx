// @ts-nocheck
"use client";

import React from 'react';
import { Send, Paperclip, Image as ImageIcon, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBuilderStore } from '@/store/builderStore';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useChat } from '@ai-sdk/react';

import { TemplateSelector } from './TemplateSelector';

export function ChatPanel() {
    const {
        messages: storeMessages = [],
        addMessage,
        isGenerating,
        setGenerating,
        currentChat,
        setCurrentChat,
        setMessages: setStoreMessages,
        updateFile,
        setActiveFile,
        files
    } = useBuilderStore();

    const [showTemplates, setShowTemplates] = React.useState(false);

    const handleTemplateSelect = async (templateId: string, data: Record<string, string>) => {
        setGenerating(true);
        try {
            // 1. Fetch template files
            const res = await fetch(`/api/templates?type=${templateId}`);
            const { files: templateFiles } = await res.json();

            if (templateFiles && templateFiles['index.html']) {
                // 2. Perform replacements
                const newFiles = { ...templateFiles };
                if (newFiles['index.html']) {
                    let content = newFiles['index.html'].code;
                    Object.keys(data).forEach(key => {
                        const cleanKey = key.trim();
                        content = content.replace(new RegExp(`{{${cleanKey}}}`, 'g'), data[key] || '');
                    });
                    newFiles['index.html'].code = content;
                }

                // 3. Update Store Files
                // @ts-ignore
                useBuilderStore.getState().setFiles(newFiles);
                setActiveFile('index.html');

                // 4. Create New Chat in DB
                const chatRes = await fetch('/api/chats', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: `Started with ${templateId} template` })
                });

                if (chatRes.ok) {
                    const newChat = await chatRes.json();
                    setCurrentChat(newChat);
                    // Add initial message
                    setStoreMessages([
                        {
                            id: Date.now().toString(),
                            role: 'assistant',
                            content: `I've generated the **${templateId}** website for you! \n\nYou can now see the result in the preview panel.`,
                            timestamp: new Date()
                        }
                    ]);
                }
            }
        } catch (e) {
            console.error(e);
        } finally {
            setGenerating(false);
        }
    };

    const scrollRef = React.useRef<HTMLDivElement>(null);

    // AI SDK Hook
    const { messages, input, setInput, append, isLoading } = useChat({
        api: '/api/chat',
        id: currentChat?.id,
        body: {
            chatId: currentChat?.id,
            files: files // Send current files as context
        },
        initialMessages: storeMessages.map(m => ({
            id: m.id,
            role: m.role as 'user' | 'assistant',
            content: m.content,
            createdAt: m.timestamp
        })),
        onResponse: (response) => {
            const chatId = response.headers.get('X-Chat-Id');
            if (chatId && !currentChat) {
                // If we started a new chat, update store
                setCurrentChat({ id: chatId, title: 'New Chat', messages: [], projectId: 'default' });
            }
        },
        onFinish: () => {
            setGenerating(false);
        },
        async onToolCall({ toolCall }) {
            if (toolCall.toolName === 'generate_file') {
                const { path, content } = toolCall.args as { path: string, content: string };
                updateFile(path, content);
                setActiveFile(path);
                return { content: `Updated ${path}`, path, status: 'success' };
            }
        },
    });

    // Sync AI SDK messages back to Zustand store
    React.useEffect(() => {
        if (messages.length > 0) {
            setStoreMessages(messages.map(m => ({
                id: m.id,
                role: m.role as 'user' | 'assistant',
                content: m.content,
                timestamp: m.createdAt || new Date()
            })));
        }
    }, [messages, setStoreMessages]);

    // Cleanup generating state
    React.useEffect(() => {
        if (!isLoading && isGenerating) {
            setGenerating(false);
        }
        if (isLoading && !isGenerating) {
            setGenerating(true);
        }
    }, [isLoading, isGenerating, setGenerating]);

    React.useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isGenerating]);

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim()) return;

        setGenerating(true);
        // Append handles the API call
        await append({
            role: 'user',
            content: input
        });
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            handleSubmit();
        }
    };

    return (
        <div className="flex flex-col h-full relative bg-background/50">
            <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center max-w-lg mx-auto p-8 animate-in fade-in zoom-in duration-500">
                        <div className="w-20 h-20 rounded-2xl bg-zinc-900 border border-primary/20 flex items-center justify-center relative mb-8 shadow-[0_0_30px_rgba(6,182,212,0.15)] group">
                            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-blue-600/20 rounded-2xl blur-xl animate-pulse-slow" />
                            <Sparkles className="w-10 h-10 text-primary z-10 group-hover:scale-110 transition-transform duration-500" />
                            <div className="absolute -inset-1 rounded-2xl border border-primary/10" />
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight mb-3 animate-in fade-in slide-in-from-bottom-3 duration-700 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                            Initialize FLASH System
                        </h2>
                        <p className="text-muted-foreground mb-8 max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200 leading-relaxed">
                            Deploy high-performance UI components and full-stack applications at warp speed.
                        </p>

                        <div className="grid grid-cols-2 gap-3 w-full animate-in fade-in slide-in-from-bottom-5 duration-1000 delay-300">
                            {['Cyberpunk Portfolio', 'SaaS Dashboard', 'AI Chat Interface', 'E-commerce Hero'].map((suggestion) => (
                                <button
                                    key={suggestion}
                                    onClick={() => setInput(`Create a ${suggestion.toLowerCase()}...`)}
                                    className="p-4 text-sm bg-card/50 hover:bg-primary/10 border border-primary/10 hover:border-primary/30 rounded-lg text-left transition-all hover:scale-[1.02] active:scale-[0.98] text-muted-foreground hover:text-primary hover:shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                                >
                                    <span className="block font-medium">{suggestion}</span>
                                </button>
                            ))}
                            {/* Template Starter Button */}
                            <button
                                onClick={() => setShowTemplates(true)}
                                className="col-span-2 p-4 text-sm bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded-lg text-center transition-all hover:scale-[1.02] active:scale-[0.98] text-primary font-bold shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                            >
                                <span className="flex items-center justify-center gap-2">
                                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4"><path d="M3 2.5C3 2.22386 3.22386 2 3.5 2H11.5C11.7761 2 12 2.22386 12 2.5V12.5C12 12.7761 11.7761 13 11.5 13H3.5C3.22386 13 3 12.7761 3 12.5V2.5ZM3.5 1C2.67157 1 2 1.67157 2 2.5V12.5C2 13.3284 2.67157 14 3.5 14H11.5C12.3284 14 13 13.3284 13 12.5V2.5C13 1.67157 12.3284 1 11.5 1H3.5ZM4.5 3.5C4.5 3.22386 4.72386 3 5 3H10C10.2761 3 10.5 3.22386 10.5 3.5C10.5 3.77614 10.2761 4 10 4H5C4.72386 4 4.5 3.77614 4.5 3.5ZM4.5 6.5C4.5 6.22386 4.72386 6 5 6H10C10.2761 6 10.5 6.22386 10.5 6.5C10.5 6.77614 10.2761 7 10 7H5C4.72386 7 4.5 6.77614 4.5 6.5Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
                                    Start with a Production Template
                                </span>
                            </button>
                        </div>
                    </div>
                )}

                <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            key={msg.id}
                            className={cn(
                                "flex gap-4 p-2 rounded-xl group",
                                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                            )}
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border border-border/50",
                                msg.role === 'user' ? "bg-blue-600 text-white" : "bg-zinc-900 text-foreground"
                            )}>
                                {msg.role === 'user' ? "U" : (
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-foreground">
                                        <path d="M12 2L2 22H22L12 2Z" fill="currentColor" />
                                    </svg>
                                )}
                            </div>

                            <div className={cn(
                                "max-w-[90%] px-4 py-3 text-sm leading-relaxed rounded-2xl shadow-sm",
                                msg.role === 'user'
                                    ? "bg-blue-600 text-white rounded-tr-sm"
                                    : "bg-muted/50 text-foreground rounded-tl-sm border border-border"
                            )}>
                                <div className="prose prose-invert prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-zinc-950 prose-pre:border prose-pre:border-border max-w-none">
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                            code({ node, className, children, ...props }) {
                                                const match = /language-(\w+)/.exec(className || '')
                                                const isInline = !match
                                                return !isInline ? (
                                                    <div className="relative group/code my-4">
                                                        <div className="absolute right-2 top-2 opacity-0 group-hover/code:opacity-100 transition-opacity">
                                                            <Button variant="ghost" size="sm" className="h-6 text-xs bg-zinc-800 text-zinc-400 hover:text-white">Copy</Button>
                                                        </div>
                                                        <code className={cn("block bg-zinc-950 p-3 rounded-lg overflow-x-auto text-xs font-mono border border-border", className)} {...props}>
                                                            {children}
                                                        </code>
                                                    </div>
                                                ) : (
                                                    <code className="bg-zinc-800 px-1 py-0.5 rounded text-xs font-mono text-zinc-300" {...props}>
                                                        {children}
                                                    </code>
                                                )
                                            }
                                        }}
                                    >
                                        {msg.content}
                                    </ReactMarkdown>
                                </div>

                                {/* Render Tool Invocations (Simulated check for now, real implementation would parse tool calls) */}
                                {/* @ts-ignore */}
                                {msg.toolInvocations?.map((toolInvocation) => (
                                    <div key={toolInvocation.toolCallId} className="mt-2 p-2 bg-zinc-900/50 rounded border border-border/50 text-xs flex items-center gap-2 text-zinc-400">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <span>Updating {toolInvocation.args.path}...</span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    ))}

                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex gap-4 p-2"
                        >
                            <div className="w-8 h-8 rounded-full bg-zinc-900 border border-border flex items-center justify-center shrink-0">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-foreground animate-pulse">
                                    <path d="M12 2L2 22H22L12 2Z" fill="currentColor" />
                                </svg>
                            </div>
                            <div className="space-y-2 max-w-[80%] w-full">
                                <div className="h-4 bg-muted/50 rounded animate-pulse w-3/4" />
                                <div className="h-4 bg-muted/50 rounded animate-pulse w-1/2" />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="p-6 bg-background z-10 relative">
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
                <div className="relative border border-primary/20 rounded-xl bg-card/50 focus-within:ring-1 focus-within:ring-primary/50 focus-within:bg-card focus-within:shadow-[0_0_20px_rgba(6,182,212,0.15)] transition-all shadow-lg overflow-hidden">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Describe your app... (e.g. 'A modern landing page for a SaaS startup')"
                        className="w-full resize-none bg-transparent border-none focus:ring-0 p-4 min-h-[96px] text-sm max-h-[300px] placeholder:text-muted-foreground/60 leading-relaxed custom-scrollbar"
                    />
                    <div className="flex items-center justify-between p-3 bg-zinc-900/30 border-t border-white/5">
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-white/10 rounded-lg">
                                <Paperclip className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-white/10 rounded-lg">
                                <ImageIcon className="w-4 h-4" />
                            </Button>
                        </div>
                        <Button
                            size="sm"
                            className={cn(
                                "h-8 px-3 gap-2 transition-all",
                                input.trim() ? "bg-foreground text-background hover:bg-white/90" : "bg-muted text-muted-foreground"
                            )}
                            onClick={() => handleSubmit()}
                            disabled={!input.trim() || isLoading}
                        >
                            <span>Generate</span>
                            <div className="bg-black/10 px-1.5 rounded text-[10px] font-mono opacity-80">⌘↵</div>
                        </Button>
                    </div>
                </div>

                <div className="text-center mt-3 text-[10px] text-muted-foreground/60">
                    v0 may display inaccurate info, including about people, so double-check its responses.
                </div>
            </div>

            <TemplateSelector
                open={showTemplates}
                onOpenChange={setShowTemplates}
                onSelect={handleTemplateSelect}
            />
        </div >
    );
}
