"use client";

import { useEffect, useState } from "react";
import type React from "react";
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
import { Loader2, Trash2, Edit, Save, X, ThumbsUp, ThumbsDown, Eye } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

interface Post {
    id: number;
    title: string;
    body: string;
    tags: string[];
    views: number;
    reactions: { likes: number; dislikes: number };
    userId: number;
}

export default function AdminPage() {
    const router = useRouter();
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    // Auth Guard
    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (!stored) {
            router.push("/login");
            return;
        }
        const user = JSON.parse(stored);
        if (user.role !== "admin") {
            router.push("/dashboard");
            return;
        }

        fetchPosts();
    }, [router]);

    const fetchPosts = () => {
        setLoading(true);
        const token = localStorage.getItem("token");
        const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

        fetch(`${process.env.NEXT_PUBLIC_API_URL}/posts?limit=100`, { headers })
            .then((r) => r.json())
            .then((data) => {
                setPosts(data.posts ?? []);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    // --- Delete Post ---
    async function handleDeletePost(id: number) {
        if (!confirm("Tem certeza que deseja apagar este post permanentemente?")) return;

        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/posts/${id}`, {
                method: "DELETE",
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });

            if (!res.ok) throw new Error(`Erro ${res.status}`);
            setPosts((prev) => prev.filter((p) => p.id !== id));
        } catch (err) {
            alert("Erro ao remover o post: " + (err instanceof Error ? err.message : String(err)));
        }
    }

    return (
        <SidebarInset>
            <PageHeader title="Painel Administrativo" subtitle="Gerenciamento Avançado de Posts" />
            <main className="flex-1 p-4 lg:p-6 overflow-auto">
                {loading ? (
                    <div className="flex items-center justify-center h-64 text-muted-foreground gap-2">
                        <Loader2 size={20} className="animate-spin" />
                        <span className="text-sm">Carregando dados globais...</span>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="text-base">Todos os Posts (Admin View)</CardTitle>
                                        <CardDescription>Gerencie o conteúdo de todos os usuários</CardDescription>
                                    </div>
                                    <Badge variant="outline" className="text-xs">{posts.length} posts carregados</Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-md border overflow-hidden">
                                    <Table>
                                        <TableHeader className="bg-muted/50">
                                            <TableRow>
                                                <TableHead className="w-[50px]">ID</TableHead>
                                                <TableHead>Título</TableHead>
                                                <TableHead className="hidden md:table-cell">Autor (ID)</TableHead>
                                                <TableHead className="hidden lg:table-cell">Engajamento</TableHead>
                                                <TableHead className="text-right w-[100px]">Ações</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {posts.map((post) => (
                                                <TableRow key={post.id}>
                                                    <TableCell className="font-medium text-xs text-muted-foreground">#{post.id}</TableCell>
                                                    <TableCell>
                                                        <div className="flex flex-col gap-1">
                                                            <span className="text-sm font-medium line-clamp-1">{post.title}</span>
                                                            <div className="flex gap-1 flex-wrap">
                                                                {post.tags.slice(0, 3).map(tag => (
                                                                    <Badge key={tag} variant="secondary" className="text-[9px] h-4 px-1">{tag}</Badge>
                                                                ))}
                                                                {post.tags.length > 3 && <span className="text-[10px] text-muted-foreground">+{post.tags.length - 3}</span>}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="hidden md:table-cell text-sm">
                                                        <Badge variant="outline">User {post.userId}</Badge>
                                                    </TableCell>
                                                    <TableCell className="hidden lg:table-cell">
                                                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                                            <span className="flex items-center gap-1"><Eye size={12} />{post.views}</span>
                                                            <span className="flex items-center gap-1"><ThumbsUp size={12} />{post.reactions.likes}</span>
                                                            <span className="flex items-center gap-1"><ThumbsDown size={12} />{post.reactions.dislikes}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                                onClick={() => handleDeletePost(post.id)}
                                                                title="Deletar permanentemente"
                                                            >
                                                                <Trash2 size={14} />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                            {posts.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                                        Nenhum post encontrado no sistema.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </main>
        </SidebarInset>
    );
}
