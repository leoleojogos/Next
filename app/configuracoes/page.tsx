"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SidebarInset } from "@/components/ui/sidebar";
import PageHeader from "@/app/_component/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Loader2, Check, Camera } from "lucide-react";
import { z } from "zod";

const profileSchema = z.object({
    firstName: z.string().min(2, "O nome deve ter no mínimo 2 caracteres."),
    lastName: z.string().min(2, "O sobrenome deve ter no mínimo 2 caracteres."),
    username: z.string().min(3, "O usuário deve ter no mínimo 3 caracteres."),
    email: z.string().email("Por favor, insira um e-mail válido."),
});

const passwordSchema = z.object({
    newPwd: z.string().min(6, "A nova senha deve ter no mínimo 6 caracteres."),
    confirm: z.string()
}).refine(data => data.newPwd === data.confirm, {
    message: "As senhas não coincidem.",
    path: ["confirm"]
});

interface UserData {
    id: number; firstName: string; lastName: string; username: string;
    email: string; phone: string; birthDate: string; image: string;
    address: { address: string; city: string; state: string; postalCode: string; country: string };
    company: { name: string; department: string; title: string };
}

export default function ConfiguracoesPage() {
    const router = useRouter();
    const [user, setUser] = useState<UserData | null>(null);
    const [form, setForm] = useState<Partial<UserData>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [savingPwd, setSavingPwd] = useState(false);
    const [savedPwd, setSavedPwd] = useState(false);
    const [password, setPassword] = useState({ current: "", newPwd: "", confirm: "" });
    const [pwdError, setPwdError] = useState("");
    const [profileError, setProfileError] = useState("");
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [photoSaved, setPhotoSaved] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [loggedUser, setLoggedUser] = useState<{
        id?: number; firstName: string; lastName: string; email?: string; image?: string;
    } | null>(null);

    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (stored) {
            const u = JSON.parse(stored);
            setLoggedUser(u);
            const userId = u.id ?? 1;
            const token = localStorage.getItem("token");
            const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${userId}`, { headers })
                .then(r => r.json())
                .then((data) => {
                    setUser(data);
                    setForm({
                        firstName: data.firstName, lastName: data.lastName,
                        username: data.username, email: data.email,
                        phone: data.phone, birthDate: data.birthDate,
                        address: data.address, company: data.company,
                    });
                })
                .finally(() => setLoading(false));
        } else {
            router.push("/login");
        }
    }, [router]);

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    }

    const setField = (key: string, value: string) => setForm(prev => ({ ...prev, [key]: value }));
    const setAddress = (key: string, value: string) =>
        setForm(prev => ({ ...prev, address: { ...(prev.address ?? user!.address), [key]: value } }));

    async function handleSave() {
        setProfileError("");

        // Validate basic profile info first (ignoring optional fields for simplicity here)
        const parsed = profileSchema.safeParse({
            firstName: form.firstName,
            lastName: form.lastName,
            username: form.username,
            email: form.email,
        });

        if (!parsed.success) {
            setProfileError(parsed.error.issues[0].message);
            return;
        }

        setSaving(true);
        const token = localStorage.getItem("token");
        const authHeader: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${user!.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", ...authHeader },
            body: JSON.stringify(form),
        });
        const updated = { ...loggedUser, ...form };
        localStorage.setItem("user", JSON.stringify(updated));
        setLoggedUser(updated as typeof loggedUser);
        setSaving(false); setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    }

    async function handlePasswordSave() {
        setPwdError("");

        const parsed = passwordSchema.safeParse({ newPwd: password.newPwd, confirm: password.confirm });
        if (!parsed.success) {
            setPwdError(parsed.error.issues[0].message);
            return;
        }

        setSavingPwd(true);
        const token = localStorage.getItem("token");
        const authHeader: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${user!.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", ...authHeader },
            body: JSON.stringify({ password: password.newPwd }),
        });
        setSavingPwd(false); setSavedPwd(true);
        setPassword({ current: "", newPwd: "", confirm: "" });
        setTimeout(() => setSavedPwd(false), 2000);
    }

    function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (ev) => {
            const dataUrl = ev.target?.result as string;
            setPhotoPreview(dataUrl);

            // Send to backend
            const token = localStorage.getItem("token");
            const authHeader: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${user!.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json", ...authHeader },
                    body: JSON.stringify({ image: dataUrl }),
                });

                if (!res.ok) {
                    alert("Erro ao salvar a foto no servidor. Arquivo muito grande?");
                    return;
                }
            } catch (err) {
                console.error("Erro ao salvar foto no servidor", err);
                alert("Falha na conexão ao salvar a foto.");
                return;
            }

            const updated = { ...loggedUser, image: dataUrl };
            localStorage.setItem("user", JSON.stringify(updated));
            setLoggedUser(updated as typeof loggedUser);
            setPhotoSaved(true);
            setTimeout(() => {
                setPhotoSaved(false);
                window.location.reload();
            }, 1000);
        };
        reader.readAsDataURL(file);
    }

    const initials = loggedUser
        ? `${loggedUser.firstName?.[0] ?? ""}${loggedUser.lastName?.[0] ?? ""}`.toUpperCase()
        : "EU";

    const SaveBtn = ({ onClick, saving: s, saved: sv, label }: { onClick: () => void; saving: boolean; saved: boolean; label: string }) => (
        <Button onClick={onClick} disabled={s}>
            {s ? <><Loader2 size={14} className="mr-2 animate-spin" />Salvando...</> : sv ? <><Check size={14} className="mr-2" />Salvo!</> : label}
        </Button>
    );

    return (
        <SidebarInset>
            <PageHeader title="Configurações" subtitle="Gerencie seus dados pessoais" />
            <main className="flex-1 p-4 lg:p-6 overflow-auto">
                {loading ? (
                    <div className="flex items-center justify-center h-64 text-muted-foreground gap-2">
                        <Loader2 size={20} className="animate-spin" />
                        <span className="text-sm">Carregando dados...</span>
                    </div>
                ) : (
                    <div className="max-w-2xl mx-auto">
                        {/* Card de foto */}
                        <Card className="mb-6">
                            <CardContent className="pt-6 flex items-center gap-5">
                                <div className="relative group shrink-0">
                                    <Avatar className="h-20 w-20">
                                        <AvatarImage src={photoPreview ?? user?.image} alt={user?.firstName} />
                                        <AvatarFallback className="text-xl bg-foreground text-background">{initials}</AvatarFallback>
                                    </Avatar>
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <Camera size={20} className="text-white" />
                                    </button>
                                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                                    <p className="text-xs text-muted-foreground capitalize mt-0.5">{user?.company?.title} · {user?.company?.department}</p>
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="mt-2 text-xs underline underline-offset-4 text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        {photoSaved ? <span className="flex items-center gap-1"><Check size={12} /> Foto salva!</span> : "Trocar foto de perfil"}
                                    </button>
                                </div>
                            </CardContent>
                        </Card>

                        <Tabs defaultValue="perfil">
                            <TabsList className="mb-4 w-full">
                                <TabsTrigger value="perfil" className="flex-1">Perfil</TabsTrigger>
                                <TabsTrigger value="endereco" className="flex-1">Endereço</TabsTrigger>
                                <TabsTrigger value="senha" className="flex-1">Senha</TabsTrigger>
                            </TabsList>

                            {/* Perfil */}
                            <TabsContent value="perfil">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Dados Pessoais</CardTitle>
                                        <CardDescription>Edite suas informações de perfil</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2"><Label>Nome</Label><Input value={form.firstName ?? ""} onChange={e => setField("firstName", e.target.value)} /></div>
                                            <div className="space-y-2"><Label>Sobrenome</Label><Input value={form.lastName ?? ""} onChange={e => setField("lastName", e.target.value)} /></div>
                                        </div>
                                        <div className="space-y-2"><Label>Usuário</Label><Input value={form.username ?? ""} onChange={e => setField("username", e.target.value)} /></div>
                                        <div className="space-y-2"><Label>E-mail</Label><Input type="email" value={form.email ?? ""} onChange={e => setField("email", e.target.value)} /></div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2"><Label>Telefone</Label><Input value={form.phone ?? ""} onChange={e => setField("phone", e.target.value)} /></div>
                                            <div className="space-y-2"><Label>Nascimento</Label><Input type="date" value={form.birthDate ?? ""} onChange={e => setField("birthDate", e.target.value)} /></div>
                                        </div>
                                        <Separator />
                                        <div className="space-y-2"><Label>Empresa</Label><Input value={user?.company?.name ?? ""} disabled className="opacity-60" /></div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2"><Label>Cargo</Label><Input value={user?.company?.title ?? ""} disabled className="opacity-60" /></div>
                                            <div className="space-y-2"><Label>Departamento</Label><Input value={user?.company?.department ?? ""} disabled className="opacity-60" /></div>
                                        </div>
                                        {profileError && <p className="text-sm text-destructive">{profileError}</p>}
                                        <div className="flex justify-end pt-2">
                                            <SaveBtn onClick={handleSave} saving={saving} saved={saved} label="Salvar alterações" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* Endereço */}
                            <TabsContent value="endereco">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Endereço</CardTitle>
                                        <CardDescription>Atualize seu endereço de contato</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2"><Label>Logradouro</Label><Input value={form.address?.address ?? ""} onChange={e => setAddress("address", e.target.value)} /></div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2"><Label>Cidade</Label><Input value={form.address?.city ?? ""} onChange={e => setAddress("city", e.target.value)} /></div>
                                            <div className="space-y-2"><Label>Estado</Label><Input value={form.address?.state ?? ""} onChange={e => setAddress("state", e.target.value)} /></div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2"><Label>CEP</Label><Input value={form.address?.postalCode ?? ""} onChange={e => setAddress("postalCode", e.target.value)} /></div>
                                            <div className="space-y-2"><Label>País</Label><Input value={form.address?.country ?? ""} onChange={e => setAddress("country", e.target.value)} /></div>
                                        </div>
                                        <div className="flex justify-end pt-2">
                                            <SaveBtn onClick={handleSave} saving={saving} saved={saved} label="Salvar endereço" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* Senha */}
                            <TabsContent value="senha">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-base">Alterar Senha</CardTitle>
                                        <CardDescription>Escolha uma nova senha segura</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2"><Label>Senha atual</Label><Input type="password" placeholder="••••••••" value={password.current} onChange={e => setPassword(p => ({ ...p, current: e.target.value }))} /></div>
                                        <Separator />
                                        <div className="space-y-2"><Label>Nova senha</Label><Input type="password" placeholder="••••••••" value={password.newPwd} onChange={e => setPassword(p => ({ ...p, newPwd: e.target.value }))} /></div>
                                        <div className="space-y-2"><Label>Confirmar nova senha</Label><Input type="password" placeholder="••••••••" value={password.confirm} onChange={e => setPassword(p => ({ ...p, confirm: e.target.value }))} /></div>
                                        {pwdError && <p className="text-sm text-destructive">{pwdError}</p>}
                                        <div className="flex justify-end pt-2">
                                            <SaveBtn onClick={handlePasswordSave} saving={savingPwd} saved={savedPwd} label="Alterar senha" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>
                )}
            </main>
        </SidebarInset>
    );
}
