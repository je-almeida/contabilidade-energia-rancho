import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="pt-BR" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
