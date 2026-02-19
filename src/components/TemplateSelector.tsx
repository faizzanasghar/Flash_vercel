'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LayoutTemplate, Rocket, Camera, Coffee, Newspaper, Briefcase, ArrowLeft } from 'lucide-react';

interface TemplateSelectorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (template: string, data: Record<string, string>) => void;
    inline?: boolean;
}

const templates = [
    { id: 'saas', name: 'SaaS Startup', icon: Rocket, description: 'Modern landing page with features & pricing.', color: 'from-blue-500/20 to-cyan-500/20' },
    { id: 'portfolio', name: 'Portfolio', icon: Camera, description: 'Minimalist creative showcase.', color: 'from-purple-500/20 to-pink-500/20' },
    { id: 'restaurant', name: 'Restaurant', icon: Coffee, description: 'Elegant menu and reservation site.', color: 'from-amber-500/20 to-orange-500/20' },
    { id: 'blog', name: 'Tech Blog', icon: Newspaper, description: 'Content-focused article layout.', color: 'from-emerald-500/20 to-teal-500/20' },
    { id: 'agency', name: 'Agency', icon: Briefcase, description: 'Professional business services site.', color: 'from-rose-500/20 to-red-500/20' },
];

const templateFields: Record<string, Record<string, string>> = {
    saas: { BRAND_NAME: '', HERO_TITLE: 'Build Faster', HERO_DESCRIPTION: 'The ultimate tool for your startup.' },
    portfolio: { NAME: '', ROLE_TITLE: 'Creative Developer', TAGLINE: 'Building digital experiences.' },
    restaurant: { RESTAURANT_NAME: '', HERO_TITLE: 'Taste the Difference', HERO_DESCRIPTION: 'Culinary excellence in every bite.' },
    blog: { BLOG_NAME: 'Tech Daily', FEATURED_TITLE: 'The Future of AI' },
    agency: { AGENCY_NAME: '', AGENCY_DESCRIPTION: 'We build digital products that matter.' },
};

function TemplateSelectorContent({
    onSelect, onClose
}: {
    onSelect: (template: string, data: Record<string, string>) => void;
    onClose: () => void;
}) {
    const [step, setStep] = useState<'select' | 'input'>('select');
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
    const [formData, setFormData] = useState<Record<string, string>>({});

    const handleTemplateClick = (id: string) => {
        setSelectedTemplate(id);
        setFormData(templateFields[id] || {});
        setStep('input');
    };

    const handleSubmit = () => {
        if (selectedTemplate) {
            onSelect(selectedTemplate, formData);
            onClose();
        }
    };

    const handleDemo = () => {
        if (selectedTemplate) {
            const demoData = { ...formData };
            Object.keys(demoData).forEach((key) => {
                if (!demoData[key]) demoData[key] = `Demo ${key.replace(/_/g, ' ')}`;
            });
            onSelect(selectedTemplate, demoData);
            onClose();
        }
    };

    const selectedT = templates.find((t) => t.id === selectedTemplate);

    return (
        <div className="flex flex-col h-full">
            {step === 'select' ? (
                <div className="grid grid-cols-1 gap-3">
                    {templates.map((t) => (
                        <button
                            key={t.id}
                            onClick={() => handleTemplateClick(t.id)}
                            className={`flex items-start gap-3 p-4 rounded-xl border border-white/5 bg-gradient-to-br ${t.color} hover:border-white/20 transition-all text-left group hover:scale-[1.01] active:scale-[0.99]`}
                        >
                            <div className="w-10 h-10 rounded-lg bg-zinc-800/80 flex items-center justify-center shrink-0 group-hover:bg-zinc-700/80 transition-colors">
                                <t.icon className="w-5 h-5 text-zinc-300" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-white text-sm mb-0.5 group-hover:text-cyan-300 transition-colors">{t.name}</h3>
                                <p className="text-xs text-zinc-400 leading-relaxed">{t.description}</p>
                            </div>
                        </button>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    <button
                        onClick={() => setStep('select')}
                        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors w-fit"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back to templates
                    </button>
                    {selectedT && (
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-zinc-800/50 border border-white/5">
                            <selectedT.icon className="w-4 h-4 text-cyan-400" />
                            <span className="text-sm font-medium text-white">{selectedT.name}</span>
                        </div>
                    )}
                    <div className="space-y-3">
                        {Object.keys(formData).map((key) => (
                            <div key={key}>
                                <Label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                                    {key.replace(/_/g, ' ')}
                                </Label>
                                <Input
                                    value={formData[key]}
                                    onChange={(e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }))}
                                    placeholder={`Enter ${key.toLowerCase().replace(/_/g, ' ')}...`}
                                    className="bg-zinc-800/60 border-zinc-700/50 focus:ring-cyan-500/50 text-sm"
                                />
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-2 pt-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleDemo}
                            className="flex-1 border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs"
                        >
                            Use Demo Values
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleSubmit}
                            className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs"
                        >
                            <LayoutTemplate className="w-3.5 h-3.5 mr-1.5" />
                            Generate
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

export function TemplateSelector({ open, onOpenChange, onSelect, inline }: TemplateSelectorProps) {
    if (inline) {
        // Render inline without overlay
        return (
            <TemplateSelectorContent
                onSelect={onSelect}
                onClose={() => onOpenChange(false)}
            />
        );
    }

    if (!open) return null;

    // Modal overlay mode
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-5 border-b border-zinc-800 flex justify-between items-center">
                    <div>
                        <h2 className="text-lg font-bold text-white">Choose a Template</h2>
                        <p className="text-xs text-zinc-400 mt-0.5">Select a starter to jumpstart your project</p>
                    </div>
                    <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white" onClick={() => onOpenChange(false)}>
                        <span className="text-lg leading-none">✕</span>
                    </Button>
                </div>
                <div className="p-5">
                    <TemplateSelectorContent
                        onSelect={onSelect}
                        onClose={() => onOpenChange(false)}
                    />
                </div>
            </div>
        </div>
    );
}
