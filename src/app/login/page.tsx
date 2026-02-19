"use client";

import { useActionState } from "react";
import { authenticate } from "@/app/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";

export default function LoginPage() {
    const [errorMessage, formAction, isPending] = useActionState(
        authenticate,
        undefined
    );

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-6 md:p-12 bg-background relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_10%,rgba(6,182,212,0.15),transparent_40%)]" />
            <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-background to-transparent" />

            <div className="z-10 w-full max-w-sm space-y-6">
                <div className="space-y-2 text-center">
                    <h1 className="text-3xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                        Welcome Back
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Enter your email to sign in to FLASH
                    </p>
                </div>

                <form action={formAction} className="space-y-4">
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
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password">Password</Label>
                        </div>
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
                        {isPending ? "Signing in..." : "Sign In"}
                    </Button>

                    {errorMessage && (
                        <div className="text-red-500 text-sm text-center">
                            <p>{errorMessage}</p>
                        </div>
                    )}
                </form>

                <div className="text-center text-sm text-muted-foreground">
                    Don&apos;t have an account?{" "}
                    <Link href="/register" className="underline underline-offset-4 hover:text-primary transition-colors">
                        Sign up
                    </Link>
                </div>
            </div>
        </div>
    );
}
