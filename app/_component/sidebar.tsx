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
        <Sidebar collapsible="icon" className="border-r">

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navItems.map((item) => {
                                // Se for o link admin, mas eu não for admin, não exibe
                                if (item.label === "Painel Admin" && loggedUser?.role !== "admin") {
                                    return null;
                                }

                                return (
                                    <SidebarMenuItem key={item.label}>
                                        <SidebarMenuButton
                                            isActive={isActive(item.href)}
                                            onClick={() => {
                                                if (item.href !== "#") router.push(item.href);
                                                if (isMobile) setOpenMobile(false);
                                            }}
                                            tooltip={item.label}
                                        >
                                            <item.icon />
                                            <span>{item.label}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                    size="lg"
                                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                >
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
                                    <ChevronsUpDown className="ml-auto size-4" />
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