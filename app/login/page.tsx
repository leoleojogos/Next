"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Hexagon, Loader2, ArrowRight } from "lucide-react";

import { z } from "zod";

const loginSchema = z.object({
    username: z.string().min(3, "O usuário deve ter pelo menos 3 caracteres."),
    password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres.")
});

export default function LoginPage() {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");

        // Validação Zod
        const result = loginSchema.safeParse({ username, password });
        if (!result.success) {
            setError(result.error.issues[0].message);
            return;
        }

        setLoading(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            if (!res.ok) {
                setError("Usuário ou senha inválidos.");
                return;
            }

            const data = await res.json();
            // Salva o token e redireciona para o dashboard
            localStorage.setItem("token", data.accessToken);
            localStorage.setItem("user", JSON.stringify(data));
            router.push("/dashboard");
        } catch {
            setError("Erro ao conectar. Tente novamente.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
            {/* Esquerda - Branding (Oculto no mobile) */}
            <div className="relative hidden lg:flex flex-col bg-zinc-950 text-white p-10 justify-between overflow-hidden">
                {/* Elemento decorativo de fundo premium */}
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black z-0" />
                <div className="absolute top-0 left-[-20%] w-[140%] h-[140%] opacity-[0.15] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white via-transparent to-transparent z-0 pointer-events-none" />

                {/* Formas abstratas de vidro/glow */}
                <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-50 z-0 transition-all duration-1000 animate-pulse" />
                <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl opacity-50 z-0" />

                {/* header da esquerda */}
                <div className="relative z-10 flex items-center gap-3 font-bold text-2xl tracking-tight">
                    <div className="bg-primary/20 text-primary border border-primary/30 p-2 rounded-xl backdrop-blur-md shadow-lg shadow-primary/20">
                        <Hexagon size={28} className="fill-primary/20" />
                    </div>
                    <span className="bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">Bina App</span>
                </div>

                {/* Citação ou slogan */}
                <div className="relative z-10 max-w-lg mb-10">
                    <blockquote className="space-y-6">
                        <p className="text-3xl font-medium leading-[1.4] tracking-tight text-white/90">
                            "A plataforma definitiva para gerenciar seus usuários, posts e transformar a maneira como sua empresa analisa dados no dia a dia."
                        </p>
                        <footer className="flex items-center gap-4">
                            <div className="w-10 h-[2px] bg-primary" />
                            <div className="flex flex-col">
                                <span className="font-semibold text-white/90">Sofia Oliveira</span>
                                <span className="text-zinc-500 text-sm">Diretora de Operações</span>
                            </div>
                        </footer>
                    </blockquote>
                </div>
            </div>

            {/* Direita - Formulário */}
            <div className="relative flex flex-col justify-center p-8 sm:p-12 lg:p-16 xl:p-24 bg-background z-10">
                {/* Glow sutil na direita para ligar os layouts */}
                <div className="absolute top-0 right-0 w-full h-1/2 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />

                <div className="mx-auto w-full max-w-[400px] space-y-8 relative z-10">
                    {/* Header para mobile */}
                    <div className="flex lg:hidden items-center gap-3 font-bold text-2xl tracking-tight text-foreground mb-8">
                        <div className="bg-primary/10 text-primary border border-primary/20 p-2 rounded-xl backdrop-blur-md">
                            <Hexagon size={28} className="fill-primary/10" />
                        </div>
                        <span>Bina App</span>
                    </div>

                    <div className="space-y-3 text-left">
                        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Acesso ao Sistema</h1>
                        <p className="text-sm text-muted-foreground/80 leading-relaxed">
                            Insira suas credenciais abaixo para entrar na plataforma e começar a trabalhar.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6 mt-4">
                        <div className="space-y-4">
                            <div className="space-y-2 text-left group">
                                <Label htmlFor="username" className="text-foreground/80 cursor-pointer">Usuário</Label>
                                <Input
                                    id="username"
                                    type="text"
                                    placeholder="emilys"
                                    autoComplete="username"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="h-12 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background focus-visible:ring-primary/30 focus-visible:border-primary transition-all duration-300"
                                />
                            </div>

                            <div className="space-y-2 text-left">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password" className="text-foreground/80 cursor-pointer">Senha</Label>
                                    <a
                                        href="#"
                                        className="text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                                    >
                                        Esqueceu a senha?
                                    </a>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="h-12 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background focus-visible:ring-primary/30 focus-visible:border-primary transition-all duration-300"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3.5 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg animate-in fade-in slide-in-from-top-1">
                                {error}
                            </div>
                        )}

                        <Button type="submit" className="w-full h-12 text-base font-medium shadow-md shadow-primary/20 group transition-all duration-300 hover:shadow-primary/30 active:scale-[0.98]" disabled={loading}>
                            {loading ? (
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            ) : (
                                <>
                                    Entrar na Plataforma
                                    <ArrowRight className="ml-2 h-4 w-4 opacity-70 group-hover:translate-x-1.5 transition-transform" />
                                </>
                            )}
                        </Button>
                    </form>

                    <p className="pt-2 text-center text-sm text-muted-foreground">
                        Não tem uma conta?{" "}
                        <button onClick={() => router.push('/register')} className="font-medium text-foreground hover:text-primary underline-offset-4 hover:underline transition-colors">
                            Criar uma conta
                        </button>
                    </p>
                </div>

                {/* Dica fixada em baixo na direita */}
                <div className="absolute bottom-6 left-0 right-0 text-center text-xs text-muted-foreground/60 flex flex-col items-center">
                    <p className="mb-2">Credenciais de teste:</p>
                    <div className="flex items-center justify-center gap-2 bg-muted/30 px-3 py-1.5 rounded-full border border-border/50 backdrop-blur-sm">
                        <span className="font-mono text-foreground/80">emilys</span>
                        <span className="text-muted-foreground/40">/</span>
                        <span className="font-mono text-foreground/80">emilyspass</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
