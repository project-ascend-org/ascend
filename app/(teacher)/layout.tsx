import { getLocale } from "next-intl/server";
import { TeacherSidebar } from "@/components/teacher/teacher-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getTeacherProfile, listTeacherClasses } from "@/lib/teacher/queries";
import { getThemeChoices } from "@/lib/theme/current";

export default async function TeacherLayout({ children }: LayoutProps<"/">) {
  const language = await getLocale();
  const [{ id, choices }, profile, classes] = await Promise.all([
    getThemeChoices(),
    getTeacherProfile(),
    listTeacherClasses(language),
  ]);

  return (
    <TooltipProvider>
      <SidebarProvider>
        <TeacherSidebar
          classes={classes}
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
