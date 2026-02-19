export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}

export interface Chat {
    id: string;
    title: string;
    projectId?: string;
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

export interface SandpackFile {
    code: string;
    active?: boolean;
    hidden?: boolean;
}
