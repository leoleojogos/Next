"use client";

import { useEffect, useState } from "react";
import type React from "react";
import { useRouter } from "next/navigation";
import { SidebarInset } from "@/components/ui/sidebar";
import PageHeader from "@/app/_component/page-header";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
    Eye,
    ThumbsUp,
    ThumbsDown,
    Search,
    Loader2,
    ChevronLeft,
    ChevronRight,
    X,
    BookOpen,
    Plus,
    Tag,
} from "lucide-react";

interface Post {
    id: number;
    title: string;
    body: string;
    tags: string[];
    views: number;
    reactions: { likes: number; dislikes: number };
    userId: number;
}

const PAGE_SIZE = 9;

export default function BlogsPage() {
    const router = useRouter();
    const [posts, setPosts] = useState<Post[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [selectedTag, setSelectedTag] = useState<string | null>(null);
    const [allTags, setAllTags] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedPost, setSelectedPost] = useState<Post | null>(null);
    const [loggedUser, setLoggedUser] = useState<{
        id?: number;
        firstName: string; lastName: string; email?: string; image?: string; role?: string;
    } | null>(null);

    // --- Create Post modal state ---
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTitle, setNewTitle] = useState("");
    const [newBody, setNewBody] = useState("");
    const [newTagsInput, setNewTagsInput] = useState("");
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState<string | null>(null);

    // --- Edit Post modal state ---
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingPost, setEditingPost] = useState<Post | null>(null);
    const [editTitle, setEditTitle] = useState("");
    const [editBody, setEditBody] = useState("");
    const [editTagsInput, setEditTagsInput] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);
    const [editError, setEditError] = useState<string | null>(null);

    // --- Delete State ---
    const [deletingId, setDeletingId] = useState<number | null>(null);

    // auth guard
    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (!stored) { router.push("/login"); return; }
        setLoggedUser(JSON.parse(stored));
    }, [router]);

    // debounce search
    useEffect(() => {
        const t = setTimeout(() => {
            setDebouncedSearch(search);
            setPage(1);
        }, 400);
        return () => clearTimeout(t);
    }, [search]);

    // reset page when tag changes
    useEffect(() => { setPage(1); }, [selectedTag]);

    // fetch posts
    useEffect(() => {
        setLoading(true);
        const skip = (page - 1) * PAGE_SIZE;

        let url: string;
        if (debouncedSearch) {
            url = `${process.env.NEXT_PUBLIC_API_URL}/posts/search?q=${encodeURIComponent(debouncedSearch)}&limit=${PAGE_SIZE}&skip=${skip}`;
        } else if (selectedTag) {
            url = `${process.env.NEXT_PUBLIC_API_URL}/posts/tag/${selectedTag}?limit=${PAGE_SIZE}&skip=${skip}`;
        } else {
            url = `${process.env.NEXT_PUBLIC_API_URL}/posts?limit=${PAGE_SIZE}&skip=${skip}`;
        }

        const token = localStorage.getItem("token");
        const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

        fetch(url, { headers })
            .then((r) => r.json())
            .then((data) => {
                setPosts(data.posts ?? []);
                setTotal(data.total ?? 0);
            })
            .finally(() => setLoading(false));
    }, [page, debouncedSearch, selectedTag]);

    // fetch all tags once
    useEffect(() => {
        const token = localStorage.getItem("token");
        const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/posts/tags`, { headers })
            .then((r) => r.json())
            .then((data: { slug: string; name: string }[]) =>
                setAllTags(data.map((t) => t.slug).slice(0, 18))
            )
            .catch(() => { });
    }, []);

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    }

    // ── Create Post ─────────────────────────────────────────────────────
    function openCreateModal() {
        setNewTitle("");
        setNewBody("");
        setNewTagsInput("");
        setCreateError(null);
        setShowCreateModal(true);
    }

    async function handleCreatePost() {
        if (!newTitle.trim() || !newBody.trim()) {
            setCreateError("Título e conteúdo são obrigatórios.");
            return;
        }
        setCreating(true);
        setCreateError(null);

        const tags = newTagsInput
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean);

        const token = localStorage.getItem("token");
        const stored = localStorage.getItem("user");
        const userId = stored ? (JSON.parse(stored).id ?? 1) : 1;

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/posts/add`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    title: newTitle.trim(),
                    body: newBody.trim(),
                    tags,
                    userId,
                }),
            });

            if (!res.ok) throw new Error(`Erro ${res.status}`);

            const created: Post = await res.json();

            // Prepend new post to the list and update total
            setPosts((prev) => [created, ...prev.slice(0, PAGE_SIZE - 1)]);
            setTotal((t) => t + 1);

            // Adiciona novas tags na barra de tags se elas ainda não existirem
            if (created.tags && created.tags.length > 0) {
                setAllTags((prev) => {
                    const newUniqueTags = created.tags.filter(t => !prev.includes(t));
                    return [...newUniqueTags, ...prev];
                });
            }

            setShowCreateModal(false);
        } catch (err: unknown) {
            setCreateError(err instanceof Error ? err.message : "Falha ao criar post.");
        } finally {
            setCreating(false);
        }
    }

    // ── Edit Post ────────────────────────────────────────────────────────
    function openEditModal(post: Post) {
        setEditingPost(post);
        setEditTitle(post.title);
        setEditBody(post.body);
        setEditTagsInput(post.tags.join(", "));
        setEditError(null);
        setShowEditModal(true);
        setSelectedPost(null); // Fecha o modal de view
    }

    async function handleUpdatePost() {
        if (!editingPost) return;
        if (!editTitle.trim() || !editBody.trim()) {
            setEditError("Título e conteúdo são obrigatórios.");
            return;
        }

        setSavingEdit(true);
        setEditError(null);

        const tags = editTagsInput
            .split(",")
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean);

        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/posts/${editingPost.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    title: editTitle.trim(),
                    body: editBody.trim(),
                    tags,
                    userId: editingPost.userId
                }),
            });

            if (!res.ok) throw new Error(`Erro ${res.status}`);

            const updated: Post = await res.json();

            // Atualiza a lista de posts e também adiciona tags potencialmente novas
            setPosts((prev) => prev.map((p) => p.id === updated.id ? updated : p));

            if (updated.tags && updated.tags.length > 0) {
                setAllTags((prev) => {
                    const newUniqueTags = updated.tags.filter(t => !prev.includes(t));
                    return [...newUniqueTags, ...prev];
                });
            }

            setShowEditModal(false);
            setEditingPost(null);
        } catch (err: unknown) {
            setEditError(err instanceof Error ? err.message : "Falha ao atualizar post.");
        } finally {
            setSavingEdit(false);
        }
    }

    // ── Delete Post ──────────────────────────────────────────────────────
    async function handleDeletePost(id: number) {
        if (!confirm("Tem certeza que deseja apagar este post?")) return;

        setDeletingId(id);
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/posts/${id}`, {
                method: "DELETE",
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });

            if (!res.ok) throw new Error(`Erro ${res.status}`);

            // Remove o post excluido da listagem visual e do modal de view (se aberto)
            setPosts((prev) => prev.filter((p) => p.id !== id));
            setTotal((t) => Math.max(0, t - 1));

            if (selectedPost?.id === id) {
                setSelectedPost(null);
            }
        } catch (err) {
            alert("Erro ao remover o post: " + (err instanceof Error ? err.message : String(err)));
        } finally {
            setDeletingId(null);
        }
    }

    const totalPages = Math.ceil(total / PAGE_SIZE);

    return (
        <>
            <SidebarInset>
                <PageHeader title="Blogs" subtitle={`${total} posts encontrados`} />
                <main className="flex-1 p-4 lg:p-6 overflow-auto">
                    <div className="space-y-5">
                        {/* Search + New Post button */}
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="relative flex-1 min-w-[180px] max-w-sm">
                                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Buscar posts..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="pl-9 h-9 text-sm"
                                />
                            </div>
                            <Button size="sm" onClick={openCreateModal} className="gap-1.5">
                                <Plus size={15} />
                                Novo Post
                            </Button>
                        </div>

                        {/* Tags */}
                        {allTags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                                <Badge
                                    variant={selectedTag === null ? "default" : "outline"}
                                    className="cursor-pointer text-xs"
                                    onClick={() => setSelectedTag(null)}
                                >
                                    Todos
                                </Badge>
                                {allTags.map((tag) => (
                                    <Badge
                                        key={tag}
                                        variant={selectedTag === tag ? "default" : "outline"}
                                        className="cursor-pointer text-xs capitalize"
                                        onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                                    >
                                        {tag}
                                    </Badge>
                                ))}
                            </div>
                        )}

                        <Separator />

                        {/* Grid */}
                        {loading ? (
                            <div className="flex items-center justify-center h-64 text-muted-foreground gap-2">
                                <Loader2 size={20} className="animate-spin" />
                                <span className="text-sm">Carregando posts...</span>
                            </div>
                        ) : posts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground gap-2">
                                <BookOpen size={32} className="opacity-30" />
                                <p className="text-sm">Nenhum post encontrado.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {posts.map((post) => (
                                    <Card
                                        key={post.id}
                                        className="flex flex-col cursor-pointer hover:shadow-md transition-shadow group"
                                        onClick={() => setSelectedPost(post)}
                                    >
                                        <CardHeader className="pb-2">
                                            <CardTitle className="text-sm font-semibold line-clamp-2 group-hover:underline leading-snug">
                                                {post.title}
                                            </CardTitle>
                                            <CardDescription className="text-xs line-clamp-3 mt-1">
                                                {post.body}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="mt-auto">
                                            <div className="flex flex-wrap gap-1 mb-3">
                                                {post.tags.map((t) => (
                                                    <Badge
                                                        key={t}
                                                        variant="secondary"
                                                        className="text-[10px] capitalize"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedTag(t);
                                                            setSearch("");
                                                        }}
                                                    >
                                                        {t}
                                                    </Badge>
                                                ))}
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1"><Eye size={12} />{post.views}</span>
                                                <span className="flex items-center gap-1"><ThumbsUp size={12} />{post.reactions.likes}</span>
                                                <span className="flex items-center gap-1"><ThumbsDown size={12} />{post.reactions.dislikes}</span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between pt-2">
                                <span className="text-xs text-muted-foreground">
                                    Página {page} de {totalPages}
                                </span>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={page === 1}
                                        onClick={() => setPage((p) => p - 1)}
                                    >
                                        <ChevronLeft size={14} />
                                        Anterior
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={page >= totalPages}
                                        onClick={() => setPage((p) => p + 1)}
                                    >
                                        Próxima
                                        <ChevronRight size={14} />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </SidebarInset>

            {/* ── View Post modal ─────────────────────────────────────────────── */}
            {selectedPost && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                    onClick={() => setSelectedPost(null)}
                >
                    <div
                        className="bg-background rounded-xl border shadow-xl w-full max-w-lg max-h-[80vh] overflow-y-auto"
                        onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}
                    >
                        <div className="sticky top-0 bg-background border-b px-6 py-4 flex items-start justify-between gap-4">
                            <h2 className="font-semibold text-base leading-snug">
                                {selectedPost.title}
                            </h2>
                            <button
                                onClick={() => setSelectedPost(null)}
                                className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <div className="px-6 py-4 space-y-4">
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {selectedPost.body}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {selectedPost.tags.map((t) => (
                                    <Badge key={t} variant="secondary" className="text-xs capitalize">{t}</Badge>
                                ))}
                            </div>
                            <Separator />
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1.5"><Eye size={14} />{selectedPost.views} visualizações</span>
                                <span className="flex items-center gap-1.5"><ThumbsUp size={14} />{selectedPost.reactions.likes}</span>
                                <span className="flex items-center gap-1.5"><ThumbsDown size={14} />{selectedPost.reactions.dislikes}</span>
                            </div>

                            {/* Admin actions inside the view modal */}
                            {loggedUser?.role === "admin" && (
                                <>
                                    <Separator />
                                    <div className="flex justify-end gap-2 pt-2">
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            className="h-8 px-3 text-xs"
                                            onClick={() => handleDeletePost(selectedPost.id)}
                                            disabled={deletingId === selectedPost.id}
                                        >
                                            {deletingId === selectedPost.id ? <Loader2 className="animate-spin h-3.5 w-3.5 mr-1" /> : null}
                                            Deletar
                                        </Button>
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            className="h-8 px-3 text-xs"
                                            onClick={() => openEditModal(selectedPost)}
                                        >
                                            Editar
                                        </Button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ── Edit Post modal ─────────────────────────────────────────────── */}
            {showEditModal && editingPost && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                    onClick={() => !savingEdit && setShowEditModal(false)}
                >
                    <div
                        className="bg-background rounded-xl border shadow-xl w-full max-w-lg"
                        onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b">
                            <h2 className="font-semibold text-base">Editar Post</h2>
                            <button
                                onClick={() => !savingEdit && setShowEditModal(false)}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="px-6 py-5 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium">Título</label>
                                <Input
                                    placeholder="Ex: Como aprender React em 30 dias"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    disabled={savingEdit}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium">Conteúdo</label>
                                <Textarea
                                    placeholder="Escreva o conteúdo do post..."
                                    value={editBody}
                                    onChange={(e) => setEditBody(e.target.value)}
                                    rows={5}
                                    disabled={savingEdit}
                                    className="resize-none"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium flex items-center gap-1.5">
                                    <Tag size={13} />
                                    Tags <span className="text-muted-foreground font-normal text-xs">(separadas por vírgula)</span>
                                </label>
                                <Input
                                    placeholder="Ex: react, javascript, frontend"
                                    value={editTagsInput}
                                    onChange={(e) => setEditTagsInput(e.target.value)}
                                    disabled={savingEdit}
                                />
                                {/* Preview tags */}
                                {editTagsInput.trim() && (
                                    <div className="flex flex-wrap gap-1 pt-1">
                                        {editTagsInput
                                            .split(",")
                                            .map((t) => t.trim().toLowerCase())
                                            .filter(Boolean)
                                            .map((t) => (
                                                <Badge key={t} variant="secondary" className="text-xs capitalize">{t}</Badge>
                                            ))}
                                    </div>
                                )}
                            </div>

                            {editError && (
                                <p className="text-sm text-destructive">{editError}</p>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex justify-end gap-2 px-6 py-4 border-t">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowEditModal(false)}
                                disabled={savingEdit}
                            >
                                Cancelar
                            </Button>
                            <Button
                                size="sm"
                                onClick={handleUpdatePost}
                                disabled={savingEdit}
                                className="gap-1.5"
                            >
                                {savingEdit ? (
                                    <><Loader2 size={14} className="animate-spin" /> Salvando...</>
                                ) : (
                                    <>Salvar Alterações</>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Create Post modal ────────────────────────────────────────────── */}
            {showCreateModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                    onClick={() => !creating && setShowCreateModal(false)}
                >
                    <div
                        className="bg-background rounded-xl border shadow-xl w-full max-w-lg"
                        onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b">
                            <h2 className="font-semibold text-base">Novo Post</h2>
                            <button
                                onClick={() => !creating && setShowCreateModal(false)}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="px-6 py-5 space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium">Título</label>
                                <Input
                                    placeholder="Ex: Como aprender React em 30 dias"
                                    value={newTitle}
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    disabled={creating}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium">Conteúdo</label>
                                <Textarea
                                    placeholder="Escreva o conteúdo do post..."
                                    value={newBody}
                                    onChange={(e) => setNewBody(e.target.value)}
                                    rows={5}
                                    disabled={creating}
                                    className="resize-none"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium flex items-center gap-1.5">
                                    <Tag size={13} />
                                    Tags <span className="text-muted-foreground font-normal text-xs">(separadas por vírgula)</span>
                                </label>
                                <Input
                                    placeholder="Ex: react, javascript, frontend"
                                    value={newTagsInput}
                                    onChange={(e) => setNewTagsInput(e.target.value)}
                                    disabled={creating}
                                />
                                {/* Preview tags */}
                                {newTagsInput.trim() && (
                                    <div className="flex flex-wrap gap-1 pt-1">
                                        {newTagsInput
                                            .split(",")
                                            .map((t) => t.trim().toLowerCase())
                                            .filter(Boolean)
                                            .map((t) => (
                                                <Badge key={t} variant="secondary" className="text-xs capitalize">{t}</Badge>
                                            ))}
                                    </div>
                                )}
                            </div>

                            {createError && (
                                <p className="text-sm text-destructive">{createError}</p>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex justify-end gap-2 px-6 py-4 border-t">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowCreateModal(false)}
                                disabled={creating}
                            >
                                Cancelar
                            </Button>
                            <Button
                                size="sm"
                                onClick={handleCreatePost}
                                disabled={creating}
                                className="gap-1.5"
                            >
                                {creating ? (
                                    <><Loader2 size={14} className="animate-spin" /> Publicando...</>
                                ) : (
                                    <><Plus size={14} /> Publicar</>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
