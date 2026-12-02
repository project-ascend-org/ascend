import { AppHeader } from "@/components/app-header";

export default function TeacherLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      {children}
    </>
  );
}
