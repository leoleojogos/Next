"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { SidebarInset } from "@/components/ui/sidebar";
import PageHeader from "@/app/_component/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Search, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

interface DummyUser {
    id: number; firstName: string; lastName: string; email: string;
    phone: string; image: string; gender: string; age: number;
    role: string;
    company: { name: string; title: string };
    address: { city: string; state: string; country: string };
}

const PAGE_SIZE = 10;

export default function UsuariosPage() {
    const router = useRouter();
    const [users, setUsers] = useState<DummyUser[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(0);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [loggedUser, setLoggedUser] = useState<{ firstName: string; lastName: string; email?: string; image?: string } | null>(null);

    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (stored) setLoggedUser(JSON.parse(stored));
        else router.push("/login");
    }, [router]);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        const skip = page * PAGE_SIZE;
        const url = search
            ? `${process.env.NEXT_PUBLIC_API_URL}/users/search?q=${encodeURIComponent(search)}&limit=${PAGE_SIZE}&skip=${skip}`
            : `${process.env.NEXT_PUBLIC_API_URL}/users?limit=${PAGE_SIZE}&skip=${skip}`;
        const token = localStorage.getItem("token");
        const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await fetch(url, { headers });
        const data = await res.json();
        setUsers(data.users ?? []);
        setTotal(data.total ?? 0);
        setLoading(false);
    }, [page, search]);

    useEffect(() => { fetchUsers(); }, [fetchUsers]);
    useEffect(() => { setPage(0); }, [search]);

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    }

    const totalPages = Math.ceil(total / PAGE_SIZE);
    const roleBadge = (role: string) =>
        role === "admin" ? "default" : role === "moderator" ? "secondary" : "outline";

    return (
        <SidebarInset>
            <PageHeader title="Usuários" subtitle={`${total} usuários cadastrados`} />
            <main className="flex-1 p-4 lg:p-6 overflow-auto">
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <CardTitle className="text-base">Lista de Usuários</CardTitle>
                                <CardDescription>Gerencie todos os usuários do sistema</CardDescription>
                            </div>
                            <div className="relative w-64">
                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Buscar por nome..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-8"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        {loading ? (
                            <div className="flex items-center justify-center h-64 text-muted-foreground gap-2">
                                <Loader2 size={20} className="animate-spin" />
                                <span className="text-sm">Carregando...</span>
                            </div>
                        ) : users.length === 0 ? (
                            <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                                Nenhum usuário encontrado.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-12">#</TableHead>
                                            <TableHead>Usuário</TableHead>
                                            <TableHead>Contato</TableHead>
                                            <TableHead>Localização</TableHead>
                                            <TableHead>Empresa</TableHead>
                                            <TableHead className="text-center">Idade</TableHead>
                                            <TableHead className="text-center">Role</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {users.map((u) => (
                                            <TableRow
                                                key={u.id}
                                                onClick={() => router.push(`/usuarios/${u.id}`)}
                                                className="cursor-pointer hover:bg-muted/50"
                                            >
                                                <TableCell className="text-muted-foreground text-xs">{u.id}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-3 min-w-max">
                                                        <Avatar className="h-8 w-8 shrink-0">
                                                            <AvatarImage src={u.image} alt={u.firstName} />
                                                            <AvatarFallback className="text-xs bg-muted text-foreground">
                                                                {u.firstName[0]}{u.lastName[0]}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <p className="text-sm font-medium whitespace-nowrap">{u.firstName} {u.lastName}</p>
                                                            <p className="text-xs text-muted-foreground capitalize">{u.gender}</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="min-w-max">
                                                    <p className="text-sm whitespace-nowrap">{u.email}</p>
                                                    <p className="text-xs text-muted-foreground whitespace-nowrap">{u.phone}</p>
                                                </TableCell>
                                                <TableCell className="min-w-max">
                                                    <p className="text-sm whitespace-nowrap">{u.address?.city || "-"}</p>
                                                    <p className="text-xs text-muted-foreground whitespace-nowrap">{(u.address?.state || u.address?.country) ? `${u.address?.state || ""}, ${u.address?.country || ""}`.replace(/^, |, $/g, '') : ""}</p>
                                                </TableCell>
                                                <TableCell className="min-w-max">
                                                    <p className="text-sm whitespace-nowrap">{u.company?.name || "-"}</p>
                                                    <p className="text-xs text-muted-foreground whitespace-nowrap">{u.company?.title || "-"}</p>
                                                </TableCell>
                                                <TableCell className="text-center text-sm">{u.age}</TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant={roleBadge(u.role)} className="capitalize text-xs whitespace-nowrap">{u.role}</Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {!loading && totalPages > 1 && (
                            <div className="flex items-center justify-between px-6 py-3 border-t">
                                <span className="text-xs text-muted-foreground">
                                    Página {page + 1} de {totalPages} · {total} usuários
                                </span>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>
                                        <ChevronLeft size={14} />
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}>
                                        <ChevronRight size={14} />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>
        </SidebarInset>
    );
}
