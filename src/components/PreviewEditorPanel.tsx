'use client';

import React from 'react';
import { SandpackProvider, SandpackPreview, useSandpack } from '@codesandbox/sandpack-react';
import Editor, { useMonaco } from '@monaco-editor/react';
import { useBuilderStore } from '@/store/builderStore';
import { sandpackTheme } from '@/lib/sandpack';
import { FileExplorer } from './FileExplorer';
import { cn } from '@/lib/utils';
import { Eye, Code2, Terminal, Smartphone, Monitor, Loader2, Globe } from 'lucide-react';
import { Button } from './ui/button';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable-polyfill';
import { motion, AnimatePresence } from 'framer-motion';

const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>FLASH – AI Website Builder</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', system-ui, sans-serif;
      background: #09090b;
      color: #a1a1aa;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 16px;
      text-align: center;
      padding: 24px;
    }
    .icon {
      width: 64px; height: 64px;
      background: linear-gradient(135deg, #06b6d4, #3b82f6);
      border-radius: 16px;
      display: flex; align-items: center; justify-content: center;
      font-size: 28px;
      margin: 0 auto 8px;
      box-shadow: 0 0 40px rgba(6,182,212,0.3);
    }
    h1 { color: #f4f4f5; font-size: 1.5rem; font-weight: 700; }
    p { font-size: 0.9rem; max-width: 320px; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="icon">⚡</div>
  <h1>FLASH is ready</h1>
  <p>Type a prompt in the chat to generate your website. Your preview will appear here instantly.</p>
</body>
</html>`;

export function PreviewEditorPanel() {
    const { files } = useBuilderStore();

    // Determine what files to show — if empty, show the placeholder
    const sandpackFiles = Object.keys(files).length > 0 ? files : {
        '/index.html': { code: DEFAULT_HTML, active: true }
    };

    // Remap file keys: ensure they start with /
    const normalizedFiles = Object.fromEntries(
        Object.entries(sandpackFiles).map(([path, file]) => {
            const normalizedPath = path.startsWith('/') ? path : `/${path}`;
            return [normalizedPath, file];
        })
    );

    const hasHtml = Object.keys(normalizedFiles).some((p) => p.endsWith('.html'));

    return (
        <SandpackProvider
            template={hasHtml ? 'static' : 'react'}
            theme={sandpackTheme}
            files={normalizedFiles}
            options={{
                classes: {
                    'sp-layout': 'h-full',
                    'sp-preview-container': 'h-full',
                    'sp-preview-iframe': 'h-full bg-background',
                }
            }}
        >
            <PreviewContent />
        </SandpackProvider>
    );
}

function PreviewContent() {
    const { files, updateFile, activeFile, setActiveFile } = useBuilderStore();
    const [activeTab, setActiveTab] = React.useState<'preview' | 'code' | 'console'>('preview');
    const [previewDevice, setPreviewDevice] = React.useState<'desktop' | 'mobile'>('desktop');
    const { sandpack } = useSandpack();
    const monaco = useMonaco();

    React.useEffect(() => {
        if (monaco) {
            monaco.editor.defineTheme('flash-dark', {
                base: 'vs-dark',
                inherit: true,
                rules: [
                    { token: 'tag', foreground: '7dd3fc' },
                    { token: 'attribute.name', foreground: 'a5f3fc' },
                    { token: 'attribute.value', foreground: '86efac' },
                ],
                colors: {
                    'editor.background': '#09090b',
                    'editor.lineHighlightBackground': '#18181b',
                    'editorLineNumber.foreground': '#3f3f46',
                    'editorLineNumber.activeForeground': '#71717a',
                },
            });
            monaco.editor.setTheme('flash-dark');
        }
    }, [monaco]);

    const handleEditorChange = (value: string | undefined) => {
        if (value !== undefined && activeFile) {
            updateFile(activeFile, value);
        }
    };

    const status = sandpack.status as string;
    const isLoading = status !== 'running' && status !== 'idle';

    const currentFileContent = activeFile
        ? (files[activeFile]?.code || files[`/${activeFile}`]?.code || '')
        : '';

    const getLanguage = (path: string) => {
        if (path.endsWith('.css')) return 'css';
        if (path.endsWith('.json')) return 'json';
        if (path.endsWith('.ts') || path.endsWith('.tsx')) return 'typescript';
        if (path.endsWith('.js')) return 'javascript';
        return 'html';
    };

    return (
        <div className="h-full flex flex-col bg-zinc-950 relative">
            {/* Loading Toast */}
            <AnimatePresence>
                {isLoading && activeTab === 'preview' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="absolute bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl"
                    >
                        <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                        <div className="flex flex-col">
                            <span className="text-xs font-medium text-foreground">
                                {status === 'installing_dependencies' ? 'Installing dependencies...' :
                                    status === 'transpiling' ? 'Compiling...' : 'Building...'}
                            </span>
                            <span className="text-[10px] text-muted-foreground">Hang tight</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toolbar */}
            <div className="flex items-center justify-between border-b border-white/5 px-3 h-10 shrink-0 bg-zinc-950/90 backdrop-blur-md z-10">
                <div className="flex items-center bg-zinc-900/50 p-0.5 rounded-lg border border-white/5">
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
                            title="Desktop view"
                        >
                            <Monitor className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                            variant={previewDevice === 'mobile' ? 'secondary' : 'ghost'}
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => setPreviewDevice('mobile')}
                            title="Mobile view"
                        >
                            <Smartphone className="w-3.5 h-3.5" />
                        </Button>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
                {activeTab === 'preview' && (
                    <div className={cn(
                        'w-full h-full flex items-center justify-center bg-zinc-900/30',
                        previewDevice === 'mobile' ? 'p-8' : ''
                    )}>
                        <div className={cn(
                            'transition-all duration-300 overflow-hidden bg-white shadow-2xl',
                            previewDevice === 'mobile'
                                ? 'w-[390px] h-[844px] rounded-[36px] border-[8px] border-zinc-800 max-h-full'
                                : 'w-full h-full rounded-none'
                        )}>
                            <SandpackPreview
                                showNavigator={false}
                                showOpenInCodeSandbox={false}
                                showRefreshButton={false}
                                style={{ width: '100%', height: '100%' }}
                            />
                        </div>
                    </div>
                )}

                {activeTab === 'code' && (
                    <div className="flex h-full w-full">
                        <div className="w-52 border-r border-white/5 shrink-0 bg-zinc-950/80">
                            <FileExplorer />
                        </div>
                        <div className="flex-1 h-full">
                            {activeFile ? (
                                <Editor
                                    height="100%"
                                    theme="flash-dark"
                                    path={activeFile}
                                    defaultLanguage={getLanguage(activeFile)}
                                    language={getLanguage(activeFile)}
                                    value={currentFileContent}
                                    onChange={handleEditorChange}
                                    options={{
                                        minimap: { enabled: false },
                                        fontSize: 13,
                                        fontFamily: 'Geist Mono, JetBrains Mono, monospace',
                                        scrollBeyondLastLine: false,
                                        padding: { top: 16 },
                                        smoothScrolling: true,
                                        wordWrap: 'on',
                                        tabSize: 2,
                                    }}
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full">
                                    <div className="flex flex-col items-center gap-3 text-muted-foreground/40">
                                        <Code2 className="w-10 h-10" />
                                        <span className="text-sm">Select a file to edit</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'console' && (
                    <div className="flex flex-col h-full bg-zinc-950 font-mono text-xs">
                        <div className="flex items-center px-4 py-2 border-b border-zinc-900">
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500/30 border border-red-500/60" />
                                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/30 border border-yellow-500/60" />
                                <div className="w-2.5 h-2.5 rounded-full bg-green-500/30 border border-green-500/60" />
                            </div>
                            <span className="ml-4 text-[10px] uppercase tracking-widest text-muted-foreground/50">Terminal</span>
                        </div>
                        <div className="p-4 space-y-1.5 text-zinc-300">
                            <div className="flex items-center gap-2">
                                <span className="text-cyan-400">➜</span>
                                <span className="text-muted-foreground/50">sandbox status:</span>
                                <span className={cn('font-bold', sandpack.status === 'running' ? 'text-emerald-400' : 'text-yellow-400')}>
                                    {sandpack.status}
                                </span>
                            </div>
                            {sandpack.status === 'running' && (
                                <div className="pl-4 space-y-1 text-zinc-500">
                                    <p className="text-emerald-400/80">✓ Ready – server started</p>
                                    <p>Compiled successfully</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function TabButton({ active, children, onClick, icon }: {
    active: boolean;
    children: React.ReactNode;
    onClick: () => void;
    icon: React.ReactNode;
}) {
    return (
        <button
            onClick={onClick}
            className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all relative',
                active
                    ? 'text-foreground bg-zinc-800 border border-white/10 shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
            )}
        >
            {icon}
            <span>{children}</span>
        </button>
    );
}
