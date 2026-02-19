"use client";

import dynamic from 'next/dynamic';
import React from 'react';

// Load the actual layout dynamically with SSR disabled
const ClientLayout = dynamic(() => import('./ClientLayout').then(mod => mod.ClientLayout), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center h-screen bg-zinc-950 text-zinc-400">
            Loading v0 clone...
        </div>
    )
});

export function DynamicLayoutWrapper() {
    return <ClientLayout />;
}
