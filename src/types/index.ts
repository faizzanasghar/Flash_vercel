export interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    codeFiles?: Record<string, string>; // path → code
    timestamp: Date;
}

export interface Chat {
    id: string;
    title: string;
    projectId: string;
    messages: Message[];
}

export interface Project {
    id: string;
    name: string;
    chats: Chat[];
}

export interface FileNode {
    name: string;
    path: string;
    content: string;
    language: string;
    isOpen?: boolean;
}

// Zustand store shape
export interface SandpackFile {
    code: string;
    active?: boolean;
    hidden?: boolean;
}

export interface BuilderStore {
    currentProject: Project | null;
    currentChat: Chat | null;
    messages: Message[];
    files: Record<string, SandpackFile>;           // path → file object
    activeFile: string | null;               // currently open in Monaco
    isGenerating: boolean;
    previewMode: "desktop" | "mobile" | "tablet";

    // actions
    setCurrentProject: (project: Project) => void;
    setCurrentChat: (chat: Chat) => void;
    addMessage: (msg: Message) => void;
    setMessages: (messages: Message[]) => void;
    setFiles: (files: Record<string, SandpackFile>) => void;
    updateFile: (path: string, content: string) => void;
    setActiveFile: (path: string) => void;
    setGenerating: (val: boolean) => void;
    setPreviewMode: (mode: "desktop" | "mobile" | "tablet") => void;

    // Sidebar State
    collapsed: boolean;
    setCollapsed: (val: boolean) => void;
    createNewChat: () => void;
}
