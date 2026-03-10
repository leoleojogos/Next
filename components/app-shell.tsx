"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { useTheme } from "next-themes";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
    LayoutDashboard,
    Users,
    FileText,
    Settings,
    LogOut,
    Bell,
    Rss,
    Moon,
    Sun,
    Monitor,
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Users, label: "Usuários", href: "/usuarios" },
    { icon: Rss, label: "Blogs", href: "/blogs" },
    { icon: FileText, label: "Relatórios", href: "#" },
    { icon: Settings, label: "Configurações", href: "/configuracoes" },
];

interface Notification {
    id: number;
    title: string;
    description: string;
    time: string;
    read: boolean;
}

const INITIAL_NOTIFICATIONS: Notification[] = [
    { id: 1, title: "Novo usuário cadastrado", description: "Emily Johnson acabou de se registrar.", time: "agora", read: false },
    { id: 2, title: "Post com alto engajamento", description: "Um post atingiu 1.000 visualizações.", time: "5 min", read: false },
    { id: 3, title: "Relatório disponível", description: "O relatório mensal está pronto para download.", time: "1 h", read: false },
    { id: 4, title: "Atualização do sistema", description: "Sistema atualizado para a versão 2.1.0.", time: "ontem", read: true },
];

interface AppShellProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
    headerRight?: React.ReactNode;
    loggedUser: { firstName?: string; lastName?: string; email?: string; image?: string } | null;
    onLogout: () => void;
}

export default function AppShell({
    children,
    title,
    subtitle,
    headerRight,
    loggedUser,
    onLogout,
}: AppShellProps) {
    const router = useRouter();
    const pathname = usePathname();
    const { theme, setTheme } = useTheme();
    const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

    const unreadCount = notifications.filter((n) => !n.read).length;

    function markAllAsRead() {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }

    function markAsRead(id: number) {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
    }

    const initials = loggedUser
        ? `${loggedUser.firstName?.[0] ?? ""}${loggedUser.lastName?.[0] ?? ""}`.toUpperCase()
        : "EU";

    function isActive(href: string) {
        if (href === "#") return false;
        if (href === "/dashboard") return pathname === "/dashboard";
        return pathname.startsWith(href);
    }

    return (
        <div className="min-h-screen flex bg-background text-foreground">
            {/* Sidebar */}
            <aside className="w-56 border-r flex flex-col shrink-0">
                <div className="p-5 border-b">
                    <span className="font-bold text-lg tracking-tight">Bina</span>
                </div>
                <nav className="flex-1 p-3 space-y-1">
                    {navItems.map(({ icon: Icon, label, href }) => (
                        <button
                            key={label}
                            onClick={() => href !== "#" && router.push(href)}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive(href)
                                ? "bg-zinc-100 text-zinc-900 border-l-2 border-zinc-900"
                                : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 border-l-2 border-transparent"
                                }`}
                        >
                            <Icon size={16} />
                            {label}
                        </button>
                    ))}
                </nav>
                <div className="p-3 border-t">
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    >
                        <LogOut size={16} />
                        Sair
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Topbar */}
                <header className="border-b px-6 py-3 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        {headerRight}
                        <div>
                            <h1 className="font-semibold text-base">{title}</h1>
                            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <DropdownMenu onOpenChange={(open) => open && markAllAsRead()}>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="relative">
                                    <Bell size={18} />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1 right-1 min-w-[16px] h-4 rounded-full bg-foreground text-background text-[10px] font-bold flex items-center justify-center px-0.5 leading-none">
                                            {unreadCount}
                                        </span>
                                    )}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-80">
                                <DropdownMenuLabel className="flex items-center justify-between py-2">
                                    <span className="font-semibold text-sm">Notificações</span>
                                    {notifications.some((n) => !n.read) && (
                                        <button
                                            onClick={markAllAsRead}
                                            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            Marcar todas como lidas
                                        </button>
                                    )}
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {notifications.length === 0 ? (
                                    <div className="py-6 text-center text-sm text-muted-foreground">
                                        Nenhuma notificação
                                    </div>
                                ) : (
                                    notifications.map((n) => (
                                        <DropdownMenuItem
                                            key={n.id}
                                            onClick={() => markAsRead(n.id)}
                                            className="flex items-start gap-3 py-3 cursor-pointer rounded-sm"
                                        >
                                            <span
                                                className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.read ? "bg-transparent" : "bg-foreground"
                                                    }`}
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-sm leading-tight ${n.read ? "font-normal text-muted-foreground" : "font-medium"}`}>
                                                    {n.title}
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                                                    {n.description}
                                                </p>
                                            </div>
                                            <span className="text-[10px] text-muted-foreground shrink-0 mt-0.5">
                                                {n.time}
                                            </span>
                                        </DropdownMenuItem>
                                    ))
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <Separator orientation="vertical" className="h-6" />
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Avatar className="h-8 w-8 cursor-pointer hover:opacity-80 transition-opacity">
                                    {loggedUser?.image && (
                                        <AvatarImage src={loggedUser.image} alt={loggedUser.firstName} />
                                    )}
                                    <AvatarFallback className="text-xs bg-foreground text-background">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-sm font-medium">
                                            {loggedUser?.firstName} {loggedUser?.lastName}
                                        </span>
                                        {loggedUser?.email && (
                                            <span className="text-xs text-muted-foreground truncate">
                                                {loggedUser.email}
                                            </span>
                                        )}
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => router.push("/configuracoes")}
                                    className="cursor-pointer"
                                >
                                    <Settings size={14} className="mr-2" />
                                    Configurações
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => setTheme("light")}
                                    className="cursor-pointer"
                                >
                                    <Sun size={14} className="mr-2" />
                                    Tema Claro
                                    {theme === "light" && (
                                        <span className="ml-auto text-xs">✓</span>
                                    )}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => setTheme("dark")}
                                    className="cursor-pointer"
                                >
                                    <Moon size={14} className="mr-2" />
                                    Tema Escuro
                                    {theme === "dark" && (
                                        <span className="ml-auto text-xs">✓</span>
                                    )}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={() => setTheme("system")}
                                    className="cursor-pointer"
                                >
                                    <Monitor size={14} className="mr-2" />
                                    Tema do Sistema
                                    {theme === "system" && (
                                        <span className="ml-auto text-xs">✓</span>
                                    )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={onLogout}
                                    className="cursor-pointer text-destructive focus:text-destructive"
                                >
                                    <LogOut size={14} className="mr-2" />
                                    Sair
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-auto p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
