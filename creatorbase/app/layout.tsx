import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "CreatorBase — Discover and vet creators with real audience data",
  description:
    "Find creators brands can actually measure. Vet creators by the numbers — real follower counts, engagement rates and audience data — then start the conversation in one place.",
  icons: { icon: "/favicon.svg" },
};

const FONTSHARE_CLASH = "https://api.fontshare.com/v2/css?f%5B%5D=clash-grotesk@400,500,600,700&display=swap";
const FONTSHARE_SWITZER = "https://api.fontshare.com/v2/css?f%5B%5D=switzer@400,500,600,700&display=swap";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {/* Fontshare typefaces: Clash Grotesk (display) + Switzer (body) */}
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTSHARE_CLASH} />
        <link rel="stylesheet" href={FONTSHARE_SWITZER} />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
