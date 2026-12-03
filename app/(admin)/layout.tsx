import { AdminNav } from "@/components/admin/admin-nav";
import { AppHeader } from "@/components/app-header";

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <AdminNav />
      {children}
    </>
  );
}
