import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { PwaProvider } from "@/components/pwa/PwaProvider";

export const metadata: Metadata = {
  title: "CreatorBase — Discover and vet creators with real audience data",
  description:
    "Find creators brands can actually measure. Vet creators by the numbers — real follower counts, engagement rates and audience data — then start the conversation in one place.",
  icons: { icon: "/favicon.svg", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "CreatorBase", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#f4f4f4" };

/** Runs before React: the browser fires this event once, often before the page has hydrated. */
const CAPTURE_INSTALL_PROMPT = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__installPrompt=e;dispatchEvent(new Event("installpromptready"))})`;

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
        <script dangerouslySetInnerHTML={{ __html: CAPTURE_INSTALL_PROMPT }} />
        <PwaProvider />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
