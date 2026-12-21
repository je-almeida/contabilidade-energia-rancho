import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Contabilidade de energia",
  description: "Controle local de energia e água da propriedade",
  applicationName: "Contabilidade de energia",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/ranchos-icon.png", type: "image/png", sizes: "1024x1024" }],
    apple: [{ url: "/ranchos-icon.png", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Contabilidade de energia",
    statusBarStyle: "default",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
