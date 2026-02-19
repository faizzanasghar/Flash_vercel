import { create } from 'zustand';
import { BuilderStore, Message, Project, Chat, SandpackFile } from '@/types';

export const useBuilderStore = create<BuilderStore>((set) => ({
    currentProject: null,
    currentChat: null,
    messages: [],
    files: {},
    activeFile: null,
    isGenerating: false,
    previewMode: 'desktop',

    setCurrentProject: (project: Project) => set({ currentProject: project }),
    setCurrentChat: (chat: Chat) => set({ currentChat: chat }),
    setMessages: (messages: Message[]) => set({ messages }),
    addMessage: (msg: Message) => set((state) => ({ messages: [...state.messages, msg] })),
    setFiles: (files: Record<string, SandpackFile>) => set({ files }),
    updateFile: (path: string, content: string) => set((state) => ({
        files: {
            ...state.files,
            [path]: { code: content, active: true }
        }
    })),
    setActiveFile: (path: string) => set({ activeFile: path }),
    setGenerating: (val: boolean) => set({ isGenerating: val }),
    setPreviewMode: (mode) => set({ previewMode: mode }),

    // Sidebar State
    collapsed: false,
    setCollapsed: (val: boolean) => set({ collapsed: val }),

    createNewChat: () => set({
        currentChat: null,
        messages: [],
        files: {},
        activeFile: null
    }),
}));
