import type { Metadata } from "next";
import { Gochi_Hand } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";
import { RoleSwitcher } from "@/components/RoleSwitcher";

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
      <head>
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=erode@400,500,600,700&f[]=general-sans@400,500,600,700&display=swap"
        />
      </head>
      <body className={`${gochiHand.variable} antialiased`}>
        <ToastProvider>
          <RoleSwitcher />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
