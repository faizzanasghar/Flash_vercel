"use client";

import React from 'react';
import { Navbar } from "@/components/Navbar";
import { Sidebar } from "@/components/Sidebar";
import { ChatPanel } from "@/components/ChatPanel";
import { PreviewEditorPanel } from "@/components/PreviewEditorPanel";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable-polyfill";
import { CommandPalette } from "@/components/CommandPalette";

export function ClientLayout() {
    return (
        <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden font-sans">
            <CommandPalette />
            <Navbar />

            <div className="flex flex-1 overflow-hidden">
                <Sidebar />

                <main className="flex-1 flex overflow-hidden">
                    <ResizablePanelGroup direction="horizontal" className="h-full w-full">
                        <ResizablePanel defaultSize={40} minSize={30} order={1}>
                            <ChatPanel />
                        </ResizablePanel>

                        <ResizableHandle withHandle />

                        <ResizablePanel defaultSize={60} minSize={30} order={2}>
                            <PreviewEditorPanel />
                        </ResizablePanel>
                    </ResizablePanelGroup>
                </main>
            </div>
        </div>
    );
}
