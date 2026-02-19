"use client";

import React from 'react';
import {
    SandpackProvider,
    SandpackLayout,
    SandpackPreview,
} from "@codesandbox/sandpack-react";
import Editor, { useMonaco } from "@monaco-editor/react";
import { useBuilderStore } from '@/store/builderStore';
import { sandpackTheme } from '@/lib/sandpack';
import { FileExplorer } from './FileExplorer';
import { cn } from '@/lib/utils';
import { Eye, Code2, Terminal, Smartphone, Monitor, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable-polyfill";
import { motion, AnimatePresence } from "framer-motion";

// @ts-ignore
import { useSandpack } from "@codesandbox/sandpack-react";

export function PreviewEditorPanel() {
    const { files } = useBuilderStore();

    return (
        <SandpackProvider
            template="nextjs"
            theme={sandpackTheme}
            files={files}
            customSetup={{
                dependencies: {
                    "lucide-react": "latest",
                    "recharts": "latest",
                    "clsx": "latest",
                    "tailwind-merge": "latest",
                    "framer-motion": "latest",
                }
            }}
            options={{
                classes: {
                    "sp-layout": "h-full",
                    "sp-preview-container": "h-full",
                    "sp-preview-iframe": "h-full bg-background",
                },
                externalResources: ["https://cdn.tailwindcss.com"]
            }}
        >
            <PreviewContent />
        </SandpackProvider>
    );
}

function PreviewContent() {
    const { files, updateFile, activeFile, setActiveFile } = useBuilderStore();
    const [activeTab, setActiveTab] = React.useState<"preview" | "code" | "console">("preview");
    const [previewDevice, setPreviewDevice] = React.useState<"desktop" | "mobile">("desktop");
    const { sandpack } = useSandpack();
    const monaco = useMonaco();

    React.useEffect(() => {
        if (monaco) {
            monaco.editor.defineTheme('v0-dark', {
                base: 'vs-dark',
                inherit: true,
                rules: [],
                colors: {
                    'editor.background': '#09090b', // zinc-950
                }
            });
            monaco.editor.setTheme('v0-dark');

            // @ts-ignore
            monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
                // @ts-ignore
                jsx: monaco.languages.typescript.JsxEmit.React,
                esModuleInterop: true,
            });
        }
    }, [monaco]);

    const handleEditorChange = (value: string | undefined) => {
        if (value !== undefined && activeFile) {
            updateFile(activeFile, value);
        }
    };

    const status = sandpack.status as string;
    const isReady = status === 'running' || status === 'idle';
    const isLoading = status !== 'running' && status !== 'idle';

    return (
        <div className="h-full flex flex-col bg-background/50 backdrop-blur-sm relative">
            {/* Status Toast */}
            <AnimatePresence>
                {isLoading && activeTab === 'preview' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="absolute bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-zinc-900 border border-border rounded-xl shadow-2xl"
                    >
                        <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                        <div className="flex flex-col">
                            <span className="text-xs font-medium text-foreground">
                                {status === 'installing_dependencies' ? 'Installing dependencies...' :
                                    status === 'transpiling' ? 'Compiling module...' :
                                        'Building...'}
                            </span>
                            <span className="text-[10px] text-muted-foreground">This might take a moment</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex items-center justify-between border-b border-border px-2 h-10 shrink-0 bg-background/80 glass z-10 backdrop-blur-md">
                <div className="flex items-center bg-zinc-900/50 p-1 rounded-lg border border-border/50 backdrop-blur-sm">
                    <TabButton active={activeTab === 'preview'} onClick={() => setActiveTab('preview')} icon={<Eye className="w-3.5 h-3.5" />}>Preview</TabButton>
                    <TabButton active={activeTab === 'code'} onClick={() => setActiveTab('code')} icon={<Code2 className="w-3.5 h-3.5" />}>Code</TabButton>
                    <TabButton active={activeTab === 'console'} onClick={() => setActiveTab('console')} icon={<Terminal className="w-3.5 h-3.5" />}>Console</TabButton>
                </div>

                {activeTab === 'preview' && (
                    <div className="flex items-center gap-1">
                        <Button
                            variant={previewDevice === 'desktop' ? 'secondary' : 'ghost'}
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setPreviewDevice('desktop')}
                        >
                            <Monitor className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                            variant={previewDevice === 'mobile' ? 'secondary' : 'ghost'}
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setPreviewDevice('mobile')}
                        >
                            <Smartphone className="w-3.5 h-3.5" />
                        </Button>
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-hidden relative">
                {activeTab === 'preview' && (
                    <div className={cn("w-full h-full flex items-center justify-center bg-zinc-900/50 relative",
                        previewDevice === 'mobile' ? "p-8" : ""
                    )}>
                        <div className="absolute inset-0 subtle-gradient pointer-events-none" />
                        <div className={cn("w-full h-full transition-all duration-300 border border-border shadow-2xl bg-background overflow-hidden relative z-10",
                            previewDevice === 'mobile' ? "w-[375px] h-[667px] rounded-[30px] border-[8px] border-zinc-800" : "w-full h-full rounded-none border-0"
                        )}>
                            <SandpackPreview
                                showNavigator={false}
                                showOpenInCodeSandbox={false}
                                showRefreshButton={false}
                            />
                        </div>
                    </div>
                )}

                {activeTab === 'code' && (
                    <div className="flex h-full w-full">
                        <div className="w-56 border-r border-border shrink-0 bg-zinc-950">
                            <FileExplorer />
                        </div>
                        <div className="flex-1 h-full bg-[#09090b]">
                            {activeFile ? (
                                <Editor
                                    height="100%"
                                    theme="v0-dark" // Use custom theme
                                    path={activeFile}
                                    defaultLanguage={activeFile.endsWith('json') ? 'json' : (activeFile.endsWith('css') ? 'css' : 'typescript')}
                                    value={files[activeFile]?.code || ''}
                                    onChange={handleEditorChange}
                                    options={{
                                        minimap: { enabled: false },
                                        fontSize: 13,
                                        fontFamily: 'Geist Mono, monospace', // Use Geist Mono
                                        scrollBeyondLastLine: false,
                                        padding: { top: 16 },
                                        smoothScrolling: true,
                                    }}
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                                    <div className="flex flex-col items-center gap-2">
                                        <Code2 className="w-8 h-8 opacity-20" />
                                        <span>Select a file to edit</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'console' && (
                    <div className="flex flex-col h-full bg-zinc-950 font-mono text-xs">
                        <div className="flex items-center px-4 py-2 border-b border-zinc-900 text-muted-foreground">
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50" />
                                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                                <div className="w-2.5 h-2.5 rounded-full bg-green-500/20 border border-green-500/50" />
                            </div>
                            <span className="ml-4 text-[10px] uppercase tracking-wider opacity-50">Terminal</span>
                        </div>
                        <div className="p-4 space-y-2 text-zinc-300">
                            <div className="flex items-center gap-2">
                                <span className="text-emerald-500">➜</span>
                                <span className="text-blue-400">~</span>
                                <span className="opacity-50">sandbox status:</span>
                                <span className={cn(
                                    "font-bold",
                                    sandpack.status === 'running' ? "text-emerald-400" : "text-yellow-400"
                                )}>{sandpack.status}</span>
                            </div>
                            <div className="pl-4 text-zinc-500">
                                <p>ready - started server on 0.0.0.0:3000</p>
                                <p className="text-emerald-500">event - compiled client and server successfully</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// @ts-ignore
function TabButton({ active, children, onClick, icon }: { active: boolean, children: React.ReactNode, onClick: () => void, icon: React.ReactNode }) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-all relative z-10",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
            )}
        >
            {active && (
                <motion.div
                    layoutId="active-tab"
                    className="absolute inset-0 bg-background rounded-md border border-border/50 shadow-sm z-[-1]"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
            )}
            {icon}
            <span>{children}</span>
        </button>
    )
}
