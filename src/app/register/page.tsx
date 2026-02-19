"use client";

import { useActionState } from "react";
import { register } from "@/app/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";

export default function RegisterPage() {
    const [errorMessage, formAction, isPending] = useActionState(
        register,
        undefined
    );

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-6 md:p-12 bg-background relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(6,182,212,0.15),transparent_40%)]" />

            <div className="z-10 w-full max-w-sm space-y-6">
                <div className="space-y-2 text-center">
                    <h1 className="text-3xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                        Create Account
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Join the FLASH platform
                    </p>
                </div>

                <form action={formAction} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="John Doe"
                            required
                            className="bg-secondary/50 border-input/50 focus:border-primary/50"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="m@example.com"
                            required
                            className="bg-secondary/50 border-input/50 focus:border-primary/50"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            required
                            className="bg-secondary/50 border-input/50 focus:border-primary/50"
                        />
                    </div>

                    <Button
                        className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 transition-all duration-300 shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                        type="submit"
                        disabled={isPending}
                    >
                        {isPending ? "Creating account..." : "Sign Up"}
                    </Button>

                    {errorMessage && (
                        <div className="text-red-500 text-sm text-center">
                            <p>{errorMessage}</p>
                        </div>
                    )}
                </form>

                <div className="text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link href="/login" className="underline underline-offset-4 hover:text-primary transition-colors">
                        Sign in
                    </Link>
                </div>
            </div>
        </div>
    );
}
