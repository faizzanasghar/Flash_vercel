"use client";

import React from "react"
import {
    Command,
} from "cmdk"
import { Search, Plus, RotateCw, File as FileIcon, Settings } from "lucide-react"

export function CommandPalette() {
    const [open, setOpen] = React.useState(false)

    React.useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                setOpen((open) => !open)
            }
        }

        document.addEventListener("keydown", down)
        return () => document.removeEventListener("keydown", down)
    }, [])

    return (
        <Command.Dialog
            open={open}
            onOpenChange={setOpen}
            label="Global Command Menu"
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[640px] max-w-full bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50 p-2"
        >
            <div className="flex items-center px-3 border-b border-zinc-900 pb-2">
                <Search className="w-4 h-4 text-zinc-500 mr-2" />
                <Command.Input
                    placeholder="Type a command or search..."
                    className="flex-1 bg-transparent border-none focus:outline-none text-zinc-200 text-sm placeholder:text-zinc-600 h-10"
                />
            </div>

            <Command.List className="max-h-[300px] overflow-y-auto py-2">
                <Command.Empty className="py-6 text-center text-sm text-zinc-500">No results found.</Command.Empty>

                <Command.Group heading="Actions" className="text-xs font-medium text-zinc-500 px-2 py-1.5">
                    <CustomCommandItem className="flex items-center px-2 py-2 text-zinc-200 text-sm rounded-md aria-selected:bg-zinc-900 cursor-pointer">
                        <Plus className="mr-2 h-4 w-4" />
                        <span>New Chat</span>
                        <div className="ml-auto text-xs text-zinc-600 tracking-widest">⌘N</div>
                    </CustomCommandItem>
                    <CustomCommandItem className="flex items-center px-2 py-2 text-zinc-200 text-sm rounded-md aria-selected:bg-zinc-900 cursor-pointer">
                        <RotateCw className="mr-2 h-4 w-4" />
                        <span>Regenerate Response</span>
                        <div className="ml-auto text-xs text-zinc-600 tracking-widest">⌘R</div>
                    </CustomCommandItem>
                </Command.Group>

                <Command.Separator className="h-px bg-zinc-900 my-1" />

                <Command.Group heading="Navigation" className="text-xs font-medium text-zinc-500 px-2 py-1.5">
                    <CustomCommandItem className="flex items-center px-2 py-2 text-zinc-200 text-sm rounded-md aria-selected:bg-zinc-900 cursor-pointer">
                        <FileIcon className="mr-2 h-4 w-4" />
                        <span>Search Files...</span>
                        <div className="ml-auto text-xs text-zinc-600 tracking-widest">⌘P</div>
                    </CustomCommandItem>
                    <CustomCommandItem className="flex items-center px-2 py-2 text-zinc-200 text-sm rounded-md aria-selected:bg-zinc-900 cursor-pointer">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                        <div className="ml-auto text-xs text-zinc-600 tracking-widest">⌘,</div>
                    </CustomCommandItem>
                </Command.Group>
            </Command.List>
        </Command.Dialog>
    )
}

function CustomCommandItem({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <Command.Item className={className}>
            {children}
        </Command.Item>
    )
}
