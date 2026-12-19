import type { Metadata } from "next";
import "./globals.scss";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ThemeScript } from "@/components/ThemeScript";
import { ImageLightbox } from "@/components/ImageLightbox";

export const metadata: Metadata = {
  title: "Markdown Preview",
  description: "Obsidian notes preview",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <ThemeScript />
        <header className="site-header">
          <ThemeToggle />
        </header>
        {children}
        <ImageLightbox />
      </body>
    </html>
  );
}