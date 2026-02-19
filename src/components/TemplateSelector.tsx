"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LayoutTemplate, Rocket, Camera, Coffee, Newspaper, Briefcase } from 'lucide-react';

interface TemplateSelectorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (template: string, data: Record<string, string>) => void;
}

const templates = [
    { id: 'saas', name: 'SaaS Startup', icon: Rocket, description: 'Modern landing page with features & pricing.' },
    { id: 'portfolio', name: 'Portfolio', icon: Camera, description: 'Minimalist creative showcase.' },
    { id: 'restaurant', name: 'Restaurant', icon: Coffee, description: 'Elegant menu and reservation site.' },
    { id: 'blog', name: 'Tech Blog', icon: Newspaper, description: 'Content-focused article layout.' },
    { id: 'agency', name: 'Agency', icon: Briefcase, description: 'Professional business services site.' },
];

export function TemplateSelector({ open, onOpenChange, onSelect }: TemplateSelectorProps) {
    const [step, setStep] = useState<'select' | 'input'>('select');
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
    const [formData, setFormData] = useState<Record<string, string>>({});

    const handleTemplateClick = (id: string) => {
        setSelectedTemplate(id);

        // Reset form data with defaults based on template
        if (id === 'saas') {
            setFormData({ BRAND_NAME: '', HERO_TITLE: 'Build Faster', HERO_DESCRIPTION: 'The ultimate tool for your startup.' });
        } else if (id === 'portfolio') {
            setFormData({ NAME: '', ROLE_TITLE: 'Creative Developer', TAGLINE: 'Building digital experiences.' });
        } else if (id === 'restaurant') {
            setFormData({ RESTAURANT_NAME: '', HERO_TITLE: 'Taste the Difference', HERO_DESCRIPTION: 'Culinary excellence in every bite.' });
        } else if (id === 'blog') {
            setFormData({ BLOG_NAME: 'Tech Daily', FEATURED_TITLE: 'The Future of AI' });
        } else if (id === 'agency') {
            setFormData({ AGENCY_NAME: '', AGENCY_DESCRIPTION: 'We build digital products that matter.' });
        }

        setStep('input');
    };

    const handleSubmit = () => {
        if (selectedTemplate) {
            onSelect(selectedTemplate, formData);
            onOpenChange(false);
            // Reset for next time
            setTimeout(() => {
                setStep('select');
                setSelectedTemplate(null);
                setFormData({});
            }, 500);
        }
    };

    const handleDemo = () => {
        if (selectedTemplate) {
            // Pass empty data, let the parent use defaults/placeholders if needed, 
            // or we fill generic defaults here.
            // For now, we pass the current formData even if empty, the logic is "if empty, use placeholder in code or generic". 
            // Better: Fill with "Demo" values specifically.
            const demoData: Record<string, string> = { ...formData };
            Object.keys(demoData).forEach(key => {
                if (!demoData[key]) demoData[key] = `Demo ${key.replace('_', ' ')}`;
            });

            onSelect(selectedTemplate, demoData);
            onOpenChange(false);
            setTimeout(() => {
                setStep('select');
                setSelectedTemplate(null);
                setFormData({});
            }, 500);
        }
    };

    return (
        <div className={open ? "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" : "hidden"}>
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden animate-in zoom-in-95 duration-200 p-0">
                <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-bold text-white">
                            {step === 'select' ? 'Choose a Foundation' : 'Customize Your Template'}
                        </h2>
                        <p className="text-zinc-400 text-sm mt-1">
                            {step === 'select' ? 'Select a production-ready template to jumpstart your project.' : 'Enter details or skip to generate a demo.'}
                        </p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)}>
                        <span className="sr-only">Close</span>
                        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-zinc-400"><path d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.1929 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.1929 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
                    </Button>
                </div>

                <div className="p-6">
                    {step === 'select' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {templates.map((t) => (
                                <button
                                    key={t.id}
                                    onClick={() => handleTemplateClick(t.id)}
                                    className="flex flex-col items-start p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 hover:border-blue-500/50 transition-all group text-left"
                                >
                                    <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center mb-4 group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-colors">
                                        <t.icon className="w-5 h-5" />
                                    </div>
                                    <h3 className="font-semibold text-white mb-1 group-hover:text-blue-400">{t.name}</h3>
                                    <p className="text-xs text-zinc-400 leading-relaxed">{t.description}</p>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {Object.keys(formData).map(key => (
                                <div key={key} className="space-y-2">
                                    <Label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{key.replace(/_/g, ' ')}</Label>
                                    <Input
                                        value={formData[key]}
                                        onChange={(e) => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
                                        placeholder={`Enter ${key.toLowerCase().replace(/_/g, ' ')}...`}
                                        className="bg-zinc-800 border-zinc-700 focus:ring-blue-500"
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="p-6 bg-zinc-900 border-t border-zinc-800 flex justify-between">
                    {step === 'input' && (
                        <Button variant="ghost" onClick={() => setStep('select')}>Back</Button>
                    )}
                    <div className="ml-auto flex gap-2">
                        {step === 'input' && (
                            <Button variant="outline" onClick={handleDemo} className="border-zinc-700 text-zinc-300 hover:bg-zinc-800">
                                Use Generic Demo
                            </Button>
                        )}
                        {step === 'input' && (
                            <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-500 text-white">
                                Generate Website
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter }; // Re-export if needed, or just standard imports
