import { SidebarInset } from "@/components/ui/sidebar";
import { Loader2 } from "lucide-react";

export default function Loading() {
    return (
        <SidebarInset>
            <div className="flex-1 flex items-center justify-center p-4 min-h-[50vh]">
                <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <Loader2 size={32} className="animate-spin text-primary" />
                    <span className="text-sm font-medium">Carregando...</span>
                </div>
            </div>
        </SidebarInset>
    );
}
