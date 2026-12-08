import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getAdminProfile } from "@/lib/admin/queries";
import { getThemeChoices } from "@/lib/theme/current";

export default async function AdminLayout({ children }: LayoutProps<"/">) {
  const [{ id, choices }, profile] = await Promise.all([
    getThemeChoices(),
    getAdminProfile(),
  ]);

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AdminSidebar
          name={profile?.full_name ?? ""}
          username={profile?.username ?? ""}
          theme={id}
          themes={choices}
        />
        <SidebarInset>{children}</SidebarInset>
      </SidebarProvider>
      <Toaster position="bottom-right" />
    </TooltipProvider>
  );
}
