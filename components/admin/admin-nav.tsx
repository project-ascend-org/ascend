import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/admin", key: "home" },
  { href: "/admin/schools", key: "schools" },
  { href: "/admin/accounts", key: "accounts" },
] as const;

export function AdminNav() {
  const t = useTranslations("Admin.nav");

  return (
    <nav aria-label={t("label")} className="flex gap-1 px-4">
      {links.map(({ href, key }) => (
        <Button key={key} asChild variant="ghost">
          <Link href={href}>{t(key)}</Link>
        </Button>
      ))}
    </nav>
  );
}
