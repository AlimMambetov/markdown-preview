import type { Metadata } from "next";
import "./globals.scss";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemeScript } from "@/components/ThemeScript";
import { WideScript } from "@/components/WideScript";
import { ImageLightbox } from "@/components/ImageLightbox";
import { Sidebar } from "@/components/Sidebar";
import { PageTransition } from "@/components/PageTransition";
import { CodeCopy } from "@/components/CodeCopy";
import { AppPreloader } from "@/components/AppPreloader";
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