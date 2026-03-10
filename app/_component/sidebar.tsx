"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroupLabel,
    SidebarGroupContent,
    useSidebar,
} from "@/components/ui/sidebar"
import {
    LayoutDashboard,
    Users,
    FileText,
    Settings,
    LogOut,
    Rss,
    Moon,
    Sun,
    Monitor,
    ShieldAlert,
    ChevronsUpDown,
    ActivitySquare,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Users, label: "Usuários", href: "/usuarios" },
    { icon: Rss, label: "Blogs", href: "/blogs" },
    { icon: FileText, label: "Relatórios", href: "#" },
    { icon: ShieldAlert, label: "Painel Admin", href: "/admin" },
    { icon: Settings, label: "Configurações", href: "/configuracoes" },
];

export default function AppSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { theme, setTheme } = useTheme();
    const { isMobile, setOpenMobile } = useSidebar();

    const [loggedUser, setLoggedUser] = useState<{
        firstName?: string; lastName?: string; email?: string; image?: string; role?: string;
    } | null>(null);

    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (stored) {
            try {
                setLoggedUser(JSON.parse(stored));
            } catch { }
        }
    }, []);

    function handleLogout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.push("/login");
    }

    const initials = loggedUser
        ? `${loggedUser.firstName?.[0] ?? ""}${loggedUser.lastName?.[0] ?? ""}`.toUpperCase()
        : "EU";

    function isActive(href: string) {
        if (href === "#") return false;
        if (href === "/dashboard") return pathname === "/dashboard";
        return pathname.startsWith(href);
    }

    if (pathname === "/login" || pathname === "/register") return null;

    return (
        <Sidebar collapsible="icon" className="border-r border-border/50 bg-sidebar">
            <SidebarHeader className="h-16 border-b border-border/50 flex flex-col justify-center px-4">
                <div className="flex items-center gap-3 overflow-hidden">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-primary to-blue-500 text-primary-foreground shadow-sm flex-shrink-0">
                        <ActivitySquare className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col gap-0.5 whitespace-nowrap leading-none transition-all group-data-[collapsible=icon]:opacity-0">
                        <span className="font-bold tracking-tight text-foreground">Bina Testes</span>
                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Workspace</span>
                    </div>
                </div>
            </SidebarHeader>

            <SidebarContent className="px-2 pt-4">
                <SidebarGroup>
                    <SidebarGroupLabel className="text-xs font-semibold text-muted-foreground uppercase tracking-widest pl-2 mb-2">
                        Navegação
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu className="gap-1.5">
                            {navItems.map((item) => {
                                // Se for o link admin, mas eu não for admin, não exibe
                                if (item.label === "Painel Admin" && loggedUser?.role !== "admin") {
                                    return null;
                                }

                                const active = isActive(item.href);

                                return (
                                    <SidebarMenuItem key={item.label}>
                                        <SidebarMenuButton
                                            isActive={active}
                                            onClick={() => {
                                                if (item.href !== "#") router.push(item.href);
                                                if (isMobile) setOpenMobile(false);
                                            }}
                                            tooltip={item.label}
                                            className={`
                                                group transition-all duration-200 ease-in-out h-10 px-3
                                                hover:bg-primary/10 hover:text-primary 
                                                active:scale-95
                                                ${active ? "bg-primary/15 text-primary font-medium border-l-2 border-primary" : "text-muted-foreground border-l-2 border-transparent"}
                                            `}
                                        >
                                            <item.icon className={`transition-transform duration-200 ${active ? "scale-110" : "group-hover:scale-110"}`} />
                                            <span className="transition-transform duration-200 group-hover:translate-x-1">{item.label}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-border/50 p-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                    size="lg"
                                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground rounded-xl transition-all hover:bg-muted/80"
                                >
                                    <Avatar className="h-9 w-9 rounded-lg border border-border/50 shadow-sm">
                                        {loggedUser?.image && (
                                            <AvatarImage src={loggedUser.image} alt={loggedUser.firstName} className="object-cover" />
                                        )}
                                        <AvatarFallback className="rounded-lg bg-primary/10 text-primary font-semibold">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:opacity-0 transition-opacity">
                                        <span className="truncate font-semibold tracking-tight text-foreground">
                                            {loggedUser?.firstName} {loggedUser?.lastName}
                                        </span>
                                        <span className="truncate text-xs text-muted-foreground">{loggedUser?.email}</span>
                                    </div>
                                    <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                                side={isMobile ? "bottom" : "right"}
                                align="end"
                                sideOffset={4}
                            >
                                <DropdownMenuLabel className="p-0 font-normal">
                                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                        <Avatar className="h-8 w-8 rounded-lg">
                                            {loggedUser?.image && (
                                                <AvatarImage src={loggedUser.image} alt={loggedUser.firstName} />
                                            )}
                                            <AvatarFallback className="rounded-lg bg-foreground text-background">
                                                {initials}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="grid flex-1 text-left text-sm leading-tight">
                                            <span className="truncate font-semibold">
                                                {loggedUser?.firstName} {loggedUser?.lastName}
                                            </span>
                                            <span className="truncate text-xs">{loggedUser?.email}</span>
                                        </div>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => router.push("/configuracoes")}>
                                    <Settings className="mr-2 h-4 w-4" />
                                    Configurações
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Sair
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}