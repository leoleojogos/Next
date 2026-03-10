"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Hexagon, Loader2, ArrowRight } from "lucide-react";

import { z } from "zod";

const addressSchema = z.object({
    address: z.string().min(5, "Informe o endereço completo."),
    city: z.string().min(2, "Informe a cidade."),
    state: z.string().min(2, "Informe o estado (UF)."),
    postalCode: z.string().min(8, "Informe um CEP válido."),
    country: z.string().min(2, "Informe o país.")
});

const registerSchema = z.object({
    firstName: z.string().min(2, "O nome deve ter no mínimo 2 caracteres."),
    lastName: z.string().min(2, "O sobrenome deve ter no mínimo 2 caracteres."),
    username: z.string().min(3, "O nome de usuário deve ter no mínimo 3 caracteres."),
    email: z.string().email("Por favor, insira um e-mail válido."),
    phone: z.string().min(10, "Telefone inválido."),
    birthDate: z.string().min(10, "Data de nascimento inválida."),
    password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres."),
    confirmPassword: z.string(),
    address: addressSchema
}).refine(data => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"]
});

export default function RegisterPage() {
    const router = useRouter();
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [birthDate, setBirthDate] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [address, setAddress] = useState({
        address: "",
        city: "",
        state: "",
        postalCode: "",
        country: "Brasil"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");

        const payload = {
            firstName, lastName, username, email, phone, birthDate, password, confirmPassword, address
        };

        const result = registerSchema.safeParse(payload);

        if (!result.success) {
            setError(result.error.issues[0].message);
            return;
        }

        setLoading(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ firstName, lastName, username, email, phone, birthDate, address, password }),
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                setError(data.message || "Erro ao criar conta. Usuário pode já existir.");
                setLoading(false);
                return;
            }

            const data = await res.json();
            // Salva o token e redireciona para o dashboard
            localStorage.setItem("token", data.accessToken);
            localStorage.setItem("user", JSON.stringify(data));
            router.push("/dashboard");
        } catch {
            setError("Erro ao conectar. Tente novamente.");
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
                            "Junte-se à plataforma definitiva para gerenciar seus usuários e transformar a maneira como sua empresa trabalha."
                        </p>
                    </blockquote>
                </div>
            </div>

            {/* Direita - Formulário */}
            <div className="relative p-6 sm:p-8 lg:p-12 xl:p-16 bg-background z-10 overflow-y-auto flex flex-col justify-center">
                {/* Glow sutil na direita para ligar os layouts */}
                <div className="absolute top-0 right-0 w-full h-1/2 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />

                <div className="mx-auto w-full max-w-[450px] space-y-6 relative z-10">
                    {/* Header para mobile */}
                    <div className="flex lg:hidden items-center gap-2 font-bold text-xl tracking-tight text-foreground mb-2">
                        <div className="bg-primary/10 text-primary border border-primary/20 p-1.5 rounded-lg backdrop-blur-md">
                            <Hexagon size={24} className="fill-primary/10" />
                        </div>
                        <span>Bina App</span>
                    </div>

                    <div className="space-y-2 text-left">
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Criar uma conta</h1>
                        <p className="text-sm text-muted-foreground/80 leading-relaxed">
                            Preencha os dados abaixo para se cadastrar na plataforma.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5 text-left group">
                                <Label htmlFor="firstName" className="text-foreground/80 cursor-pointer text-sm">Nome</Label>
                                <Input
                                    id="firstName" type="text" placeholder="Ex: João" required
                                    value={firstName} onChange={(e) => setFirstName(e.target.value)}
                                    className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                />
                            </div>
                            <div className="space-y-1.5 text-left group">
                                <Label htmlFor="lastName" className="text-foreground/80 cursor-pointer text-sm">Sobrenome</Label>
                                <Input
                                    id="lastName" type="text" placeholder="Ex: Silva" required
                                    value={lastName} onChange={(e) => setLastName(e.target.value)}
                                    className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5 text-left group">
                            <Label htmlFor="username" className="text-foreground/80 cursor-pointer text-sm">Nome de Usuário</Label>
                            <Input
                                id="username" type="text" placeholder="Ex: joaosilva" required
                                value={username} onChange={(e) => setUsername(e.target.value)}
                                className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                            />
                        </div>

                        <div className="space-y-1.5 text-left group">
                            <Label htmlFor="email" className="text-foreground/80 cursor-pointer text-sm">E-mail</Label>
                            <Input
                                id="email" type="email" placeholder="Ex: joao@email.com" required
                                value={email} onChange={(e) => setEmail(e.target.value)}
                                className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5 text-left group">
                                <Label htmlFor="phone" className="text-foreground/80 cursor-pointer text-sm">Telefone</Label>
                                <Input
                                    id="phone" type="text" placeholder="(11) 99999-9999" required
                                    value={phone} onChange={(e) => setPhone(e.target.value)}
                                    className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                />
                            </div>
                            <div className="space-y-1.5 text-left group">
                                <Label htmlFor="birthDate" className="text-foreground/80 cursor-pointer text-sm">Nascimento</Label>
                                <Input
                                    id="birthDate" type="date" required
                                    value={birthDate} onChange={(e) => setBirthDate(e.target.value)}
                                    className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <h3 className="text-sm font-semibold border-b pb-1 mb-3 text-muted-foreground">Endereço Residencial</h3>

                            <div className="space-y-3">
                                <div className="space-y-1.5 text-left group">
                                    <Label htmlFor="streetAddress" className="text-foreground/80 cursor-pointer text-sm">Logradouro</Label>
                                    <Input
                                        id="streetAddress" type="text" placeholder="Rua das Flores, 123" required
                                        value={address.address} onChange={(e) => setAddress({ ...address, address: e.target.value })}
                                        className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5 text-left group">
                                        <Label htmlFor="city" className="text-foreground/80 cursor-pointer text-sm">Cidade</Label>
                                        <Input
                                            id="city" type="text" placeholder="São Paulo" required
                                            value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })}
                                            className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                        />
                                    </div>
                                    <div className="space-y-1.5 text-left group">
                                        <Label htmlFor="state" className="text-foreground/80 cursor-pointer text-sm">Estado (UF)</Label>
                                        <Input
                                            id="state" type="text" placeholder="SP" required
                                            value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })}
                                            className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5 text-left group">
                                        <Label htmlFor="postalCode" className="text-foreground/80 cursor-pointer text-sm">CEP</Label>
                                        <Input
                                            id="postalCode" type="text" placeholder="00000-000" required
                                            value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                                            className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                        />
                                    </div>
                                    <div className="space-y-1.5 text-left group">
                                        <Label htmlFor="country" className="text-foreground/80 cursor-pointer text-sm">País</Label>
                                        <Input
                                            id="country" type="text" placeholder="Brasil" required
                                            value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })}
                                            className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-2 border-t mt-4 mb-2" />

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5 text-left group">
                                <Label htmlFor="password" className="text-foreground/80 cursor-pointer text-sm">Senha</Label>
                                <Input
                                    id="password" type="password" placeholder="••••••••" required
                                    value={password} onChange={(e) => setPassword(e.target.value)}
                                    className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                />
                            </div>
                            <div className="space-y-1.5 text-left group">
                                <Label htmlFor="confirmPassword" className="text-foreground/80 cursor-pointer text-sm">Confirmar</Label>
                                <Input
                                    id="confirmPassword" type="password" placeholder="••••••••" required
                                    value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="h-10 bg-muted/40 border-muted-foreground/20 focus-visible:bg-background"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-2 text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg animate-in fade-in slide-in-from-top-1">
                                {error}
                            </div>
                        )}

                        <Button type="submit" className="w-full h-10 text-sm font-medium shadow-md shadow-primary/20 group transition-all duration-300 hover:shadow-primary/30 active:scale-[0.98]" disabled={loading}>
                            {loading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <>
                                    Cadastrar
                                    <ArrowRight className="ml-2 h-4 w-4 opacity-70 group-hover:translate-x-1.5 transition-transform" />
                                </>
                            )}
                        </Button>
                    </form>

                    <p className="pt-1 text-center text-sm text-muted-foreground">
                        Já tem uma conta?{" "}
                        <button onClick={() => router.push('/login')} className="font-medium text-foreground hover:text-primary underline-offset-4 hover:underline transition-colors">
                            Faça login
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}
