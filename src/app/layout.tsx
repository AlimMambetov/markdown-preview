import type { Metadata } from "next";
import "./globals.scss";
import { SiteHeader } from "@/components/navigation";
import { ThemeScript, WideScript } from "@/scripts";
import { ImageLightbox, PageTransition, CodeCopy } from "@/components/note";
import { Sidebar } from "@/components/sidebar";
import { AppPreloader } from "@/components/ui";
import { getTree, filterVisibleTree } from "@/lib/tree";

export const metadata: Metadata = {
  title: "Markdown Preview",
  description: "Obsidian notes preview",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const tree = filterVisibleTree(getTree());

  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <ThemeScript />
        <WideScript />
        <AppPreloader />
        <Sidebar tree={tree} />
        <div className="layout-shell">
          <SiteHeader />
          <div className="layout-content">
            <PageTransition>{children}</PageTransition>
          </div>
        </div>
        <ImageLightbox />
        <CodeCopy />
      </body>
    </html>
  );
}