import { AppHeader } from "@/components/app-header";

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      {children}
    </>
  );
}
