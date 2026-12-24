import type { Metadata, Viewport } from "next";
import { Literata, Nunito } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { RoleSwitcher } from "@/components/RoleSwitcher";

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "PetConnect — Find trusted care for your pet",
    template: "%s · PetConnect",
  },
  description:
    "A warm, friendly directory of vets, groomers, boarders, trainers, sitters and more — reviewed by our care team.",
  icons: { icon: "/favicon.svg" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "PetConnect", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#fff9f2",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${literata.variable} ${nunito.variable}`}>
      <body className="antialiased">
        <ToastProvider>
          {children}
          <RoleSwitcher />
        </ToastProvider>
      </body>
    </html>
  );
}
