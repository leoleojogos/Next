"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { Bell, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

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

export default function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
    const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
    const { theme, setTheme } = useTheme();

    const unreadCount = notifications.filter((n) => !n.read).length;

    function markAllAsRead() {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }

    function markAsRead(id: number) {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
    }

    return (
        <header className="flex h-14 shrink-0 items-center justify-between border-b px-4 lg:h-16 lg:px-6">
            <div className="flex items-center gap-3">
                <SidebarTrigger className="-ml-2" />
                <Separator orientation="vertical" className="h-4" />
                <div>
                    <h1 className="font-semibold text-base">{title}</h1>
                    {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
                </div>
            </div>

            <div className="flex items-center gap-2">
                {/* Theme Toggle Button */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                >
                    <Sun className="h-5 w-5 dark:hidden" />
                    <Moon className="hidden h-5 w-5 dark:block" />
                    <span className="sr-only">Alternar tema</span>
                </Button>

                {/* Notifications Dropdown */}
                <DropdownMenu onOpenChange={(open) => open && markAllAsRead()}>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="relative group">
                            <Bell size={18} className="text-muted-foreground group-hover:text-foreground transition-colors" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center px-0.5 leading-none">
                                    {unreadCount}
                                </span>
                            )}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80 rounded-lg">
                        <DropdownMenuLabel className="flex items-center justify-between py-2">
                            <span className="font-semibold text-sm">Notificações</span>
                            {unreadCount > 0 && (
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
                                    className="flex items-start gap-3 py-3 cursor-pointer rounded-md"
                                >
                                    <span
                                        className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.read ? "bg-transparent" : "bg-primary"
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
            </div>
        </header>
    );
}
