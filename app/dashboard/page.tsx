"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SidebarInset } from "@/components/ui/sidebar";
import PageHeader from "@/app/_component/page-header";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    TrendingUp,
    TrendingDown,
    Loader2,
} from "lucide-react";

interface DummyUser {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    image: string;
    role: string;
    company: { name: string };
}

interface DummyPost {
    id: number;
    title: string;
    views: number;
    reactions: { likes: number; dislikes: number };
    userId: number;
}

export default function DashboardPage() {
    const router = useRouter();
    const [users, setUsers] = useState<DummyUser[]>([]);
    const [posts, setPosts] = useState<DummyPost[]>([]);
    const [totalUsers, setTotalUsers] = useState(0);
    const [totalPosts, setTotalPosts] = useState(0);
    const [loading, setLoading] = useState(true);
    const [loggedUser, setLoggedUser] = useState<{
        firstName: string; lastName: string; email?: string; image?: string;
    } | null>(null);

    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (!stored) { router.push("/login"); return; }
        setLoggedUser(JSON.parse(stored));

        const token = localStorage.getItem("token");
        const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

        Promise.all([
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/users?limit=5&select=id,firstName,lastName,email,image,role,company`, { headers }).then(r => r.json()),
            fetch(`${process.env.NEXT_PUBLIC_API_URL}/posts?limit=5`, { headers }).then(r => r.json()),
        ]).then(([usersData, postsData]) => {
            setUsers(usersData.users ?? []);
            setTotalUsers(usersData.total ?? 0);
            setPosts(postsData.posts ?? []);
            setTotalPosts(postsData.total ?? 0);
        }).catch(console.error)
            .finally(() => setLoading(false));
    }, [router]);

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    }

    const metrics = [
        { title: "Total de Usuários", value: totalUsers.toString(), change: "+12%", up: true },
        { title: "Posts Publicados", value: totalPosts.toString(), change: "+8%", up: true },
        { title: "Curtidas nos Posts", value: posts.reduce((s, p) => s + p.reactions.likes, 0).toString(), change: "+5%", up: true },
        { title: "Visualizações", value: posts.reduce((s, p) => s + p.views, 0).toLocaleString("pt-BR"), change: "+3%", up: true },
    ];

    const initials = (u: DummyUser) => `${u.firstName[0]}${u.lastName[0]}`.toUpperCase();

    return (
        <SidebarInset>
            <PageHeader title="Dashboard" subtitle={loggedUser ? `Bem-vindo, ${loggedUser.firstName}!` : "Bem-vindo de volta"} />
            <main className="flex-1 p-4 lg:p-6 overflow-auto">
                {loading ? (
                    <div className="flex items-center justify-center h-64 text-muted-foreground gap-2">
                        <Loader2 size={20} className="animate-spin" />
                        <span className="text-sm">Carregando dados...</span>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Metric cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {metrics.map((m) => (
                                <Card key={m.title}>
                                    <CardHeader className="pb-2">
                                        <CardDescription className="text-xs">{m.title}</CardDescription>
                                        <CardTitle className="text-2xl">{m.value}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                            {m.up ? <TrendingUp size={13} className="text-foreground" /> : <TrendingDown size={13} />}
                                            <span>{m.change} este mês</span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                            {/* Usuários recentes */}
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-base">Usuários Recentes</CardTitle>
                                            <CardDescription>Últimos cadastros no sistema</CardDescription>
                                        </div>
                                        <Badge variant="outline" className="text-xs">{totalUsers} total</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-0">
                                    {users.map((u, i) => (
                                        <div key={u.id}>
                                            <div
                                                onClick={() => router.push(`/usuarios/${u.id}`)}
                                                className="flex items-center gap-3 py-3 cursor-pointer rounded-md hover:bg-muted/50 transition-colors px-1 -mx-1"
                                            >
                                                <Avatar className="h-8 w-8 shrink-0">
                                                    <AvatarImage src={u.image} alt={u.firstName} />
                                                    <AvatarFallback className="text-xs bg-muted text-foreground">{initials(u)}</AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">{u.firstName} {u.lastName}</p>
                                                    <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                                                </div>
                                                <Badge variant="outline" className="text-xs shrink-0 capitalize">{u.role}</Badge>
                                            </div>
                                            {i < users.length - 1 && <Separator />}
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* Posts recentes */}
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-base">Posts Recentes</CardTitle>
                                            <CardDescription>Publicações com mais engajamento</CardDescription>
                                        </div>
                                        <Badge variant="outline" className="text-xs">{totalPosts} total</Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-0">
                                    {posts.map((p, i) => (
                                        <div key={p.id}>
                                            <div className="flex items-start gap-3 py-3">
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium line-clamp-1">{p.title}</p>
                                                    <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                                                        <span>👁 {p.views}</span>
                                                        <span>👍 {p.reactions.likes}</span>
                                                        <span>👎 {p.reactions.dislikes}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            {i < posts.length - 1 && <Separator />}
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}
            </main>
        </SidebarInset>
    );
}
