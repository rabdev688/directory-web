import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Gochi_Hand, Manrope } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";

const gochiHand = Gochi_Hand({
  variable: "--font-gochi",
  subsets: ["latin"],
  weight: "400",
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "WedConnect — Your day, beautifully planned.",
  description: "An elegant directory of wedding venues, photographers, planners, and more.",
  icons: {
    icon: "/favicon.png",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "WedConnect",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbf8f4",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${gochiHand.variable} ${cormorantGaramond.variable} ${manrope.variable} antialiased`}>
        <ToastProvider>
          {process.env.NODE_ENV !== "production" && <RoleSwitcher />}
          {children}
          <ServiceWorkerRegister />
          <InstallPrompt />
        </ToastProvider>
      </body>
    </html>
  );
}
