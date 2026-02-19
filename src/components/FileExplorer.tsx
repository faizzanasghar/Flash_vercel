"use client";

import React from 'react';
import {
    ChevronRight,
    ChevronDown,
    FileCode,
    FileJson,
    File as FileIcon,
    Folder,
    FileType
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBuilderStore } from '@/store/builderStore';

interface FileNode {
    name: string;
    path: string;
    type: 'file' | 'folder';
    children?: FileNode[];
    depth: number;
}

export function FileExplorer() {
    const { files, activeFile, setActiveFile } = useBuilderStore();

    const fileTree = React.useMemo(() => {
        const root: FileNode[] = [];

        Object.keys(files).sort().forEach(path => {
            const parts = path.split('/').filter(Boolean);
            let currentLevel = root;

            parts.forEach((part, index) => {
                const isFile = index === parts.length - 1;
                const existingNode = currentLevel.find(node => node.name === part);

                if (existingNode) {
                    if (!isFile && existingNode.children) {
                        currentLevel = existingNode.children;
                    }
                } else {
                    const newNode: FileNode = {
                        name: part,
                        path: isFile ? path : '',
                        type: isFile ? 'file' : 'folder',
                        depth: index,
                        children: isFile ? undefined : []
                    };
                    currentLevel.push(newNode);
                    if (!isFile && newNode.children) {
                        currentLevel = newNode.children;
                    }
                }
            });
        });

        return root;
    }, [files]);

    return (
        <div className="flex flex-col h-full text-zinc-400 font-sans text-xs">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
                <span className="font-medium text-xs uppercase tracking-wider text-muted-foreground">Explorer</span>
            </div>
            <div className="flex-1 overflow-y-auto py-2">
                {fileTree.map((node, i) => (
                    <FileTreeNode
                        key={node.name + i}
                        node={node}
                        activeFile={activeFile}
                        onSelect={setActiveFile}
                    />
                ))}
            </div>
        </div>
    );
}

function FileTreeNode({
    node,
    activeFile,
    onSelect
}: {
    node: FileNode;
    activeFile: string | null;
    onSelect: (path: string) => void;
}) {
    const [isOpen, setIsOpen] = React.useState(true);

    const isSelected = node.type === 'file' && activeFile === node.path;

    const handleClick = () => {
        if (node.type === 'folder') {
            setIsOpen(!isOpen);
        } else {
            onSelect(node.path);
        }
    };

    const Icon = node.type === 'folder'
        ? (isOpen ? ChevronDown : ChevronRight)
        : getFileIcon(node.name);

    return (
        <div>
            <div
                className={cn(
                    "flex items-center gap-1.5 py-1 px-3 cursor-pointer select-none transition-colors border-l-2 border-transparent",
                    isSelected
                        ? "bg-zinc-900 text-white border-blue-500"
                        : "hover:bg-zinc-900/50 hover:text-zinc-200"
                )}
                style={{ paddingLeft: `${node.depth * 12 + 12}px` }}
                onClick={handleClick}
            >
                <span className="opacity-70 shrink-0">
                    {node.type === 'folder' ? (
                        <Icon className="w-3 h-3" />
                    ) : (
                        <Icon className="w-3.5 h-3.5" />
                    )}
                </span>

                {node.type === 'folder' && (
                    <Folder className={cn("w-3.5 h-3.5 text-blue-400/80 mr-0.5", isOpen ? "fill-blue-400/20" : "")} />
                )}

                <span className="truncate">{node.name}</span>
            </div>

            {node.type === 'folder' && isOpen && node.children && (
                <div>
                    {node.children.map((child, i) => (
                        <FileTreeNode
                            key={child.name + i}
                            node={child}
                            activeFile={activeFile}
                            onSelect={onSelect}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

function getFileIcon(filename: string) {
    if (filename.endsWith('.tsx') || filename.endsWith('.ts')) return FileCode;
    if (filename.endsWith('.css')) return FileType;
    if (filename.endsWith('.json')) return FileJson;
    return FileIcon;
}
