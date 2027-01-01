import type { Metadata } from "next";
import "./globals.scss";
import { ViewTransitions } from "next-view-transitions";
import { SiteHeader } from "@/components/navigation";
import { ThemeScript, WideScript } from "@/scripts";
import { ImageLightbox, PageTransition, CodeCopy } from "@/components/note";
import { Sidebar } from "@/components/sidebar";
import { AppPreloader } from "@/components/ui";
import { getTree, filterVisibleTree } from "@/lib/tree";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const tree = filterVisibleTree(getTree());

  return (
    <ViewTransitions>
      <html lang={SITE.lang} suppressHydrationWarning>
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
    </ViewTransitions>
  );
}