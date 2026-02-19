import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface SandpackFile {
    code: string;
    active?: boolean;
    hidden?: boolean;
}

export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}

export interface StoredChat {
    id: string;
    title: string;
    createdAt: string;
    messages: Message[];
    files: Record<string, SandpackFile>;
}

export interface BuilderStore {
    // Current session
    currentChatId: string | null;
    messages: Message[];
    files: Record<string, SandpackFile>;
    activeFile: string | null;
    isGenerating: boolean;
    previewMode: 'desktop' | 'mobile';

    // Sidebar
    collapsed: boolean;
    activeView: 'chat' | 'templates' | 'projects';
    searchQuery: string;

    // Chat history (persisted)
    chats: StoredChat[];

    // Actions
    setGenerating: (val: boolean) => void;
    setPreviewMode: (mode: 'desktop' | 'mobile') => void;
    setCollapsed: (val: boolean) => void;
    setActiveView: (view: 'chat' | 'templates' | 'projects') => void;
    setSearchQuery: (q: string) => void;

    // File actions
    setFiles: (files: Record<string, SandpackFile>) => void;
    updateFile: (path: string, content: string) => void;
    setActiveFile: (path: string) => void;

    // Chat session actions
    createNewChat: () => void;
    loadChat: (chatId: string) => void;
    saveCurrentChat: (title?: string) => void;
    deleteChat: (chatId: string) => void;

    // Message actions
    setMessages: (messages: Message[]) => void;
    addMessage: (msg: Message) => void;
}

const generateId = () => Math.random().toString(36).substring(2) + Date.now().toString(36);

export const useBuilderStore = create<BuilderStore>()(
    persist(
        (set, get) => ({
            // Current session
            currentChatId: null,
            messages: [],
            files: {},
            activeFile: null,
            isGenerating: false,
            previewMode: 'desktop',

            // Sidebar
            collapsed: false,
            activeView: 'chat',
            searchQuery: '',

            // Chat history
            chats: [],

            // Basic setters
            setGenerating: (val) => set({ isGenerating: val }),
            setPreviewMode: (mode) => set({ previewMode: mode }),
            setCollapsed: (val) => set({ collapsed: val }),
            setActiveView: (view) => set({ activeView: view }),
            setSearchQuery: (q) => set({ searchQuery: q }),

            // File actions
            setFiles: (files) => set({ files }),
            updateFile: (path, content) => set((state) => ({
                files: {
                    ...state.files,
                    [path]: { code: content, active: true }
                }
            })),
            setActiveFile: (path) => set({ activeFile: path }),

            // Message actions
            setMessages: (messages) => set({ messages }),
            addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),

            // Create a brand new chat session
            createNewChat: () => {
                const state = get();
                // Save current session before clearing if it has content
                if (state.messages.length > 0) {
                    state.saveCurrentChat();
                }
                set({
                    currentChatId: null,
                    messages: [],
                    files: {},
                    activeFile: null,
                    activeView: 'chat',
                });
            },

            // Load an existing chat from history
            loadChat: (chatId) => {
                const { chats, messages, currentChatId, saveCurrentChat } = get();
                // Save current chat first if different
                if (currentChatId !== chatId && messages.length > 0) {
                    saveCurrentChat();
                }
                const chat = chats.find((c) => c.id === chatId);
                if (chat) {
                    set({
                        currentChatId: chat.id,
                        messages: chat.messages,
                        files: chat.files || {},
                        activeFile: Object.keys(chat.files || {})[0] || null,
                        activeView: 'chat',
                    });
                }
            },

            // Save current chat session to history
            saveCurrentChat: (title?: string) => {
                const { currentChatId, messages, files, chats } = get();
                if (messages.length === 0) return;

                const chatId = currentChatId || generateId();
                const chatTitle = title
                    || messages.find(m => m.role === 'user')?.content?.slice(0, 60)
                    || 'New Chat';

                const updatedChat: StoredChat = {
                    id: chatId,
                    title: chatTitle,
                    createdAt: new Date().toISOString(),
                    messages,
                    files,
                };

                const existingIndex = chats.findIndex((c) => c.id === chatId);
                let updatedChats: StoredChat[];

                if (existingIndex >= 0) {
                    updatedChats = [...chats];
                    updatedChats[existingIndex] = updatedChat;
                } else {
                    updatedChats = [updatedChat, ...chats];
                }

                set({ chats: updatedChats, currentChatId: chatId });
            },

            // Delete a chat from history
            deleteChat: (chatId) => {
                set((state) => ({
                    chats: state.chats.filter((c) => c.id !== chatId),
                    ...(state.currentChatId === chatId ? {
                        currentChatId: null,
                        messages: [],
                        files: {},
                        activeFile: null,
                    } : {}),
                }));
            },
        }),
        {
            name: 'flash-builder-store',
            storage: createJSONStorage(() => localStorage),
            // Only persist certain fields to avoid huge localStorage
            partialize: (state) => ({
                chats: state.chats,
                collapsed: state.collapsed,
                previewMode: state.previewMode,
            }),
        }
    )
);
