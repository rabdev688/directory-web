import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

const switzer = localFont({
  src: [
    { path: "./fonts/Switzer-Variable.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/Switzer-VariableItalic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-switzer",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const description =
  "DesignBase is a directory of independent design studios — interiors, architecture, interface and illustration. Look at the work, then talk to the people who made it.";

export const metadata: Metadata = {
  title: {
    default: "DesignBase — Independent design studios",
    template: "%s — DesignBase",
  },
  description,
  applicationName: "DesignBase",
  openGraph: {
    title: "DesignBase — Independent design studios",
    description,
    type: "website",
    siteName: "DesignBase",
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#ececec",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${switzer.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-stage font-body text-ink">
        <ToastProvider>
          {children}
          <div className="grain" aria-hidden="true" />
        </ToastProvider>
      </body>
    </html>
  );
}
