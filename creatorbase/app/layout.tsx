import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { RoleSwitcher } from "@/components/RoleSwitcher";

const grotesk = Plus_Jakarta_Sans({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "CreatorBase — Vet creators by the numbers",
  description: "Find and vet content creators for brand partnerships, backed by real audience data.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${grotesk.variable} ${plexMono.variable} antialiased`}>
        <ToastProvider>
          {children}
          <RoleSwitcher />
        </ToastProvider>
      </body>
    </html>
  );
}
