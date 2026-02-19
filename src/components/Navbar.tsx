"use client";

import React from 'react';
import { Share, ExternalLink, Menu, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Navbar() {
    return (
        <nav className="h-14 border-b border-border bg-background flex items-center justify-between px-4 z-50">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 font-bold text-lg tracking-tight group cursor-pointer">
                    <div className="w-6 h-6 bg-primary text-primary-foreground flex items-center justify-center rounded-sm group-hover:rotate-12 transition-transform duration-300 shadow-[0_0_10px_rgba(6,182,212,0.5)]">F</div>
                    <span className="text-foreground drop-shadow-[0_0_5px_rgba(6,182,212,0.5)]">FLASH</span>
                </div>
                <div className="h-4 w-px bg-border mx-2" />
                <span className="text-sm text-muted-foreground hover:text-primary cursor-pointer transition-colors font-medium">
                    by Fort Tech
                </span>
            </div>

            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="gap-2 h-8 text-xs font-medium border-border/60 hover:bg-muted/50">
                    <Share className="w-3.5 h-3.5" />
                    Share
                </Button>
                <Button variant="default" size="sm" className="h-8 gap-2 text-xs font-medium bg-foreground text-background hover:bg-foreground/90 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]">
                    <ExternalLink className="w-3.5 h-3.5" />
                    Deploy
                </Button>
                <div className="ml-2 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <div className="w-full h-full rounded-full bg-gradient-to-tr from-purple-500 to-blue-500" />
                </div>
            </div>
        </nav>
    );
}
