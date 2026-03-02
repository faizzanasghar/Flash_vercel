// @ts-nocheck
'use client';

import React from 'react';
import { Send, Sparkles, LayoutTemplate, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBuilderStore } from '@/store/builderStore';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useChat } from '@ai-sdk/react';

// AI SDK v6: message.content can be string | ContentPart[] — always coerce to string
function getMessageText(content: unknown): string {
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) {
        return content
            .map((part: any) => {
                if (typeof part === 'string') return part;
                if (part?.type === 'text') return part.text ?? '';
                return '';
            })
            .join('');
    }
    return String(content ?? '');
}

export function ChatPanel() {
    const {
        messages: storeMessages,
        setMessages: setStoreMessages,
        isGenerating,
        setGenerating,
        currentChatId,
        updateFile,
        setActiveFile,
        files,
        setActiveView,
        saveCurrentChat,
        setFiles,
    } = useBuilderStore();

    const scrollRef = React.useRef<HTMLDivElement>(null);

    // Convert stored messages to AI SDK format
    const initialMessages = React.useMemo(() => storeMessages.map((m) => ({
        id: m.id,
        role: m.role as 'user' | 'assistant',
        content: m.content,
    })), []); // Only on mount — currentChatId changes handle resets

    const { messages, input, setInput, append, isLoading, reload, stop, setMessages: setAiMessages } = useChat({
        api: '/api/chat',
        id: currentChatId || 'default',
        initialMessages,
        body: { files },
        onFinish: (message) => {
            setGenerating(false);
            // Sync to store and save
            const updatedMessages = [...messages, message].map((m) => ({
                id: m.id,
                role: m.role as 'user' | 'assistant',
                content: m.content,
                timestamp: new Date().toISOString(),
            }));
            setStoreMessages(updatedMessages);
            saveCurrentChat();
        },
        onToolCall: async ({ toolCall }) => {
            if (toolCall.toolName === 'generate_file') {
                const { path, content } = toolCall.args as { path: string; content: string };
                updateFile(path, content);
                setActiveFile(path);
                return { path, content, status: 'success' };
            }
            if (toolCall.toolName === 'load_template') {
                const { templateId, data } = toolCall.args as { templateId: string; data: Record<string, string> };
                try {
                    const res = await fetch(`/api/templates?type=${templateId}`);
                    if (!res.ok) throw new Error('Failed to fetch template');
                    const { files: templateFiles } = await res.json();

                    if (templateFiles && templateFiles['index.html']) {
                        const newFiles = { ...templateFiles };
                        let content = newFiles['index.html'].code;
                        Object.keys(data).forEach((key) => {
                            const cleanKey = key?.trim();
                            content = content.replace(new RegExp(`{{${cleanKey}}}`, 'g'), data[key] || cleanKey);
                        });
                        newFiles['index.html'].code = content;

                        setFiles(newFiles);
                        setActiveFile('index.html');
                        return { templateId, status: 'success' };
                    }
                    throw new Error('Invalid template data');
                } catch (error) {
                    console.error('Template loading error:', error);
                    return { error: 'Failed to load template', status: 'error' };
                }
            }
        },
        onError: (error) => {
            console.error('Chat error:', error);
            setGenerating(false);
        },
    });

    React.useEffect(() => {
        // If store has messages but AI SDK doesn't (like right after a template loads or chat switch)
        // or if they are wildly out of sync, force AI SDK to adopt store messages
        if (!isLoading && storeMessages.length !== messages.length && storeMessages.length > 0) {
            // Check if storeMessages is newer (e.g. from template load)
            setAiMessages(storeMessages.map(m => ({
                id: m.id,
                role: m.role,
                content: m.content
            } as any)));
        }
    }, [currentChatId, storeMessages.length, messages.length, isLoading, setAiMessages]);

    // Sync AI SDK messages → Zustand store
    React.useEffect(() => {
        if (messages.length > 0) {
            setStoreMessages(messages.map((m) => ({
                id: m.id,
                role: m.role as 'user' | 'assistant',
                content: getMessageText(m.content),  // Safe v6 coercion
                timestamp: new Date().toISOString(),
            })));
        }
    }, [messages]);

    // Sync generating state
    React.useEffect(() => {
        if (isLoading && !isGenerating) setGenerating(true);
        if (!isLoading && isGenerating) setGenerating(false);
    }, [isLoading]);

    // Auto-scroll
    React.useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const handleSubmit = async (promptText?: string) => {
        const text = promptText || input;
        if (!text?.trim() || isLoading) return;
        setInput('');
        setGenerating(true);
        await append({ role: 'user', content: text?.trim() });
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const SUGGESTIONS = [
        { label: '🌙 Cyberpunk Portfolio', prompt: 'Create a stunning cyberpunk-themed personal portfolio website with dark background, neon colors, and animated elements.' },
        { label: '📊 SaaS Dashboard', prompt: 'Create a beautiful SaaS analytics dashboard with dark theme, charts, stats cards, and sidebar navigation.' },
        { label: '☕ Coffee Shop Site', prompt: 'Create an elegant coffee shop landing page with warm colors, a hero section, menu, and reservation form.' },
        { label: '🛍️ E-commerce Store', prompt: 'Create a modern e-commerce product page with a product grid, filters, cart button, and vibrant design.' },
    ];

    return (
        <div className="flex flex-col h-full relative bg-zinc-950/50">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center px-6 animate-in fade-in zoom-in duration-500">
                        {/* Icon */}
                        <div className="relative mb-6">
                            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-cyan-500/20 flex items-center justify-center shadow-[0_0_40px_rgba(6,182,212,0.2)]">
                                <Sparkles className="w-8 h-8 text-cyan-400" />
                            </div>
                            <div className="absolute -inset-2 rounded-2xl border border-cyan-500/10 animate-pulse" />
                        </div>

                        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-200 to-cyan-400 mb-2">
                            Initialize FLASH
                        </h2>
                        <p className="text-sm text-muted-foreground mb-8 max-w-xs leading-relaxed">
                            Describe any website or app. AI will build it and show a live preview instantly.
                        </p>

                        {/* Suggestion Cards */}
                        <div className="grid grid-cols-2 gap-2 w-full">
                            {SUGGESTIONS.map((s) => (
                                <button
                                    key={s.label}
                                    onClick={() => handleSubmit(s.prompt)}
                                    className="p-3 text-left text-xs bg-zinc-900/60 hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-500/30 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.97] text-muted-foreground hover:text-cyan-300 group"
                                >
                                    {s.label}
                                </button>
                            ))}
                            {/* Templates Button */}
                            <button
                                onClick={() => setActiveView('templates')}
                                className="col-span-2 p-3 text-xs bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 hover:border-cyan-500/40 rounded-xl text-center transition-all hover:scale-[1.01] active:scale-[0.98] text-cyan-400 font-semibold flex items-center justify-center gap-2"
                            >
                                <LayoutTemplate className="w-3.5 h-3.5" />
                                Start with a Production Template
                            </button>
                        </div>
                    </div>
                )}

                <AnimatePresence initial={false}>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25 }}
                            className={cn(
                                'flex gap-3',
                                msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                            )}
                        >
                            {/* Avatar */}
                            <div className={cn(
                                'w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold',
                                msg.role === 'user'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-zinc-800 border border-white/10 text-cyan-400'
                            )}>
                                {msg.role === 'user' ? 'U' : <Sparkles className="w-3.5 h-3.5" />}
                            </div>

                            {/* Bubble */}
                            <div className={cn(
                                'max-w-[88%] px-4 py-3 text-sm rounded-2xl shadow-sm',
                                msg.role === 'user'
                                    ? 'bg-blue-600 text-white rounded-tr-sm'
                                    : 'bg-zinc-900 border border-white/5 text-foreground rounded-tl-sm'
                            )}>
                                {/* Tool calls progress indicator */}
                                {msg.toolInvocations?.map((inv) => (
                                    <div key={inv.toolCallId} className="flex items-center gap-2 mb-2 text-xs text-cyan-400/80 bg-cyan-500/10 border border-cyan-500/20 rounded-lg px-3 py-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                                        <span>{inv.toolName === 'load_template' ? `Loading ${inv.args?.templateId} template...` : `Generating ${inv.args?.path || 'file'}...`}</span>
                                    </div>
                                ))}
                                <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-zinc-950 prose-pre:border prose-pre:border-white/10">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {msg.content}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex gap-3"
                        >
                            <div className="w-7 h-7 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center shrink-0">
                                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                            </div>
                            <div className="bg-zinc-900 border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 space-y-2">
                                <div className="flex gap-1.5 items-center">
                                    {[0, 1, 2].map((i) => (
                                        <div
                                            key={i}
                                            className="w-1.5 h-1.5 rounded-full bg-cyan-400/60 animate-bounce"
                                            style={{ animationDelay: `${i * 150}ms` }}
                                        />
                                    ))}
                                    <span className="text-xs text-muted-foreground ml-1">FLASH is building...</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-white/5">
                <div className="relative border border-white/10 rounded-xl bg-zinc-900/70 focus-within:border-cyan-500/40 focus-within:shadow-[0_0_20px_rgba(6,182,212,0.08)] transition-all">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Describe your website... (e.g. 'A modern SaaS landing page')"
                        disabled={isLoading}
                        rows={3}
                        className="w-full resize-none bg-transparent border-none focus:ring-0 p-4 pb-2 text-sm placeholder:text-muted-foreground/40 leading-relaxed outline-none disabled:opacity-50"
                        style={{ minHeight: '80px', maxHeight: '200px' }}
                    />
                    <div className="flex items-center justify-between px-3 py-2">
                        <span className="text-[10px] text-muted-foreground/30 font-mono">⌘↵ to send</span>
                        <div className="flex items-center gap-2">
                            {isLoading && (
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 px-2 text-xs text-muted-foreground hover:text-red-400"
                                    onClick={stop}
                                >
                                    Stop
                                </Button>
                            )}
                            <Button
                                size="sm"
                                className={cn(
                                    'h-8 px-3 gap-1.5 text-xs font-medium transition-all',
                                    input?.trim() && !isLoading
                                        ? 'bg-cyan-500 text-black hover:bg-cyan-400'
                                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                                )}
                                onClick={() => handleSubmit()}
                                disabled={!input?.trim() || isLoading}
                            >
                                <Send className="w-3.5 h-3.5" />
                                Generate
                            </Button>
                        </div>
                    </div>
                </div>
                <p className="text-center text-[10px] text-muted-foreground/30 mt-2">
                    FLASH may make mistakes. Review generated code before deploying.
                </p>
            </div>
        </div>
    );
}
