import type { Metadata } from "next";
import { Geist_Mono, Noto_Sans_Khmer } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { themeCss } from "@/lib/theme/css";
import { getCurrentTheme } from "@/lib/theme/current";
import { fontVariables } from "@/lib/theme/fonts";
import "./globals.css";

const notoSansKhmer = Noto_Sans_Khmer({
  variable: "--font-khmer",
  subsets: ["khmer"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const css = themeCss();

// The language and theme come from the request, so every page waits for them.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return { title: t("title") };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const { id, theme } = await getCurrentTheme();

  return (
    <html
      lang={locale}
      data-theme={id}
      className={`${fontVariables} ${notoSansKhmer.variable} ${geistMono.variable} h-full antialiased ${theme.dark ? "dark" : ""}`}
    >
      <head>
        {/* Built from themes.json, which only allows hex colors and rem sizes. */}
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
