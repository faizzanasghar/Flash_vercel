// @ts-nocheck
'use client';

import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { ChatPanel } from '@/components/ChatPanel';
import { PreviewEditorPanel } from '@/components/PreviewEditorPanel';
import { TemplateSelector } from '@/components/TemplateSelector';
import { ProjectsPanel } from '@/components/ProjectsPanel';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable-polyfill';
import { useBuilderStore } from '@/store/builderStore';

export function ClientLayout() {
    const { activeView, setActiveView } = useBuilderStore();

    const handleTemplateSelect = async (templateId: string, data: Record<string, string>) => {
        const store = useBuilderStore.getState();
        store.setGenerating(true);

        try {
            const res = await fetch(`/api/templates?type=${templateId}`);
            if (!res.ok) throw new Error('Failed to load template');

            const { files: templateFiles } = await res.json();

            if (templateFiles && templateFiles['index.html']) {
                const newFiles = { ...templateFiles };
                // Replace template placeholders
                if (newFiles['index.html']) {
                    let content = newFiles['index.html'].code;
                    Object.keys(data).forEach((key) => {
                        const cleanKey = key?.trim();
                        content = content.replace(new RegExp(`{{${cleanKey}}}`, 'g'), data[key] || cleanKey);
                    });
                    newFiles['index.html'].code = content;
                }

                store.setFiles(newFiles);
                store.setActiveFile('index.html');

                // Add a message to chat
                const chatMsg = {
                    id: Date.now().toString(),
                    role: 'assistant' as const,
                    content: `I've loaded the **${templateId}** template! ✨ You can see it in the preview panel. Feel free to ask me to customize it further.`,
                    timestamp: new Date().toISOString(),
                };
                store.setMessages([chatMsg]);
                store.saveCurrentChat(`${templateId} Template`);
            }
        } catch (error) {
            console.error('Template load error:', error);
        } finally {
            store.setGenerating(false);
            setActiveView('chat');
        }
    };

    return (
        <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden font-sans">
            <Navbar />

            <div className="flex flex-1 overflow-hidden">
                <Sidebar />

                <main className="flex-1 flex overflow-hidden">
                    {activeView === 'projects' ? (
                        <ProjectsPanel />
                    ) : (
                        <ResizablePanelGroup direction="horizontal" className="h-full w-full">
                            <ResizablePanel defaultSize={38} minSize={28} order={1}>
                                {activeView === 'templates' ? (
                                    <div className="h-full overflow-y-auto bg-zinc-950/50">
                                        <div className="p-4">
                                            <div className="mb-4">
                                                <h2 className="text-lg font-bold text-white">Templates</h2>
                                                <p className="text-sm text-muted-foreground">Choose a production-ready starting point</p>
                                            </div>
                                            <TemplateSelector
                                                open={true}
                                                onOpenChange={(open) => { if (!open) setActiveView('chat'); }}
                                                onSelect={handleTemplateSelect}
                                                inline={true}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <ChatPanel />
                                )}
                            </ResizablePanel>

                            <ResizableHandle withHandle />

                            <ResizablePanel defaultSize={62} minSize={30} order={2}>
                                <PreviewEditorPanel />
                            </ResizablePanel>
                        </ResizablePanelGroup>
                    )}
                </main>
            </div>
        </div>
    );
}
