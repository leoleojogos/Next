"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { SidebarInset } from "@/components/ui/sidebar";
import PageHeader from "@/app/_component/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    ArrowLeft, Loader2, Mail, Phone, MapPin, Briefcase, Calendar, User,
} from "lucide-react";

interface UserDetail {
    id: number; firstName: string; lastName: string; username: string;
    email: string; phone: string; birthDate: string; age: number;
    gender: string; image: string; bloodGroup: string; height: number;
    weight: number; eyeColor: string; role: string; university: string;
    address: { address: string; city: string; state: string; postalCode: string; country: string };
    company: { name: string; department: string; title: string; address: { city: string; country: string } };
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value?: string | number }) {
    if (!value) return null;
    return (
        <div className="flex items-start gap-3 py-2.5">
            <Icon size={15} className="text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium break-all">{value}</p>
            </div>
        </div>
    );
}

export default function UsuarioDetalhe() {
    const router = useRouter();
    const params = useParams();
    const id = params?.id as string;
    const [user, setUser] = useState<UserDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [loggedUser, setLoggedUser] = useState<{ firstName: string; lastName: string; email?: string; image?: string } | null>(null);

    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (stored) setLoggedUser(JSON.parse(stored));
        else router.push("/login");

        const token = localStorage.getItem("token");
        const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

        fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/${id}`, { headers })
            .then(r => r.json())
            .then(setUser)
            .finally(() => setLoading(false));
    }, [id, router]);

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    }

    const initials = user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : "??";
    const roleBadge = (role: string) =>
        role === "admin" ? "default" : role === "moderator" ? "secondary" : "outline";

    return (
        <SidebarInset>
            <PageHeader title={loading ? "Carregando..." : `${user?.firstName} ${user?.lastName}`} subtitle="Detalhe do usuário" />
            <main className="flex-1 p-4 lg:p-6 overflow-auto">
                <Button variant="ghost" className="mb-4 text-muted-foreground" onClick={() => router.back()}>
                    <ArrowLeft size={16} className="mr-2" />
                    Voltar
                </Button>
                {loading ? (
                    <div className="flex items-center justify-center h-64 text-muted-foreground gap-2">
                        <Loader2 size={20} className="animate-spin" />
                        <span className="text-sm">Carregando...</span>
                    </div>
                ) : user && (
                    <div className="max-w-3xl mx-auto space-y-5">
                        <Card>
                            <CardContent className="pt-6 flex items-center gap-5">
                                <Avatar className="h-20 w-20 shrink-0">
                                    <AvatarImage src={user.image} alt={user.firstName} />
                                    <AvatarFallback className="text-xl bg-foreground text-background">{initials}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h2 className="font-semibold text-lg">{user.firstName} {user.lastName}</h2>
                                        <Badge variant={roleBadge(user.role)} className="capitalize text-xs">{user.role}</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground">@{user.username}</p>
                                    <p className="text-sm text-muted-foreground mt-0.5">
                                        {[user.company?.title, user.company?.department, user.company?.name].filter(Boolean).join(" · ")}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Contato</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-0">
                                    <InfoRow icon={Mail} label="E-mail" value={user.email} />
                                    <Separator /><InfoRow icon={Phone} label="Telefone" value={user.phone} />
                                    <Separator /><InfoRow icon={User} label="Usuário" value={user.username} />
                                    <Separator /><InfoRow icon={Calendar} label="Data de Nascimento" value={`${user.birthDate} (${user.age} anos)`} />
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Endereço</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-0">
                                    <InfoRow icon={MapPin} label="Logradouro" value={user.address?.address} />
                                    <Separator /><InfoRow icon={MapPin} label="Cidade / Estado" value={[user.address?.city, user.address?.state].filter(Boolean).join(", ")} />
                                    <Separator /><InfoRow icon={MapPin} label="CEP" value={user.address?.postalCode} />
                                    <Separator /><InfoRow icon={MapPin} label="País" value={user.address?.country} />
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Empresa</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-0">
                                    <InfoRow icon={Briefcase} label="Empresa" value={user.company?.name} />
                                    <Separator /><InfoRow icon={Briefcase} label="Cargo" value={user.company?.title} />
                                    <Separator /><InfoRow icon={Briefcase} label="Departamento" value={user.company?.department} />
                                    <Separator /><InfoRow icon={MapPin} label="Localização" value={[user.company?.address?.city, user.company?.address?.country].filter(Boolean).join(", ")} />
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Dados Físicos</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-0">
                                    <InfoRow icon={User} label="Gênero" value={user.gender} />
                                    <Separator /><InfoRow icon={User} label="Altura" value={`${user.height} cm`} />
                                    <Separator /><InfoRow icon={User} label="Peso" value={`${user.weight} kg`} />
                                    <Separator /><InfoRow icon={User} label="Tipo Sanguíneo" value={user.bloodGroup} />
                                    <Separator /><InfoRow icon={User} label="Cor dos Olhos" value={user.eyeColor} />
                                    <Separator /><InfoRow icon={User} label="Universidade" value={user.university} />
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}
            </main>
        </SidebarInset>
    );
}
