import type { Metadata } from "next";
import { Cormorant_Garamond, Gochi_Hand, Lato } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { RoleSwitcher } from "@/components/RoleSwitcher";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["300", "400", "700"],
});

const gochiHand = Gochi_Hand({
  variable: "--font-gochi",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "WedConnect — Your day, beautifully planned.",
  description: "An elegant directory of wedding venues, photographers, planners, and more.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${cormorant.variable} ${lato.variable} ${gochiHand.variable} antialiased`}>
        <ToastProvider>
          {children}
          <RoleSwitcher />
        </ToastProvider>
      </body>
    </html>
  );
}
