import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/sora";
import "./globals.css";
import { FeedbackProvider } from "@/components/ui/Feedback";

export const metadata: Metadata = {
  title: { default: "Nexora — Plataforma interna", template: "%s · Nexora" },
  description: "Ideias em soluções reais. Central operacional, comercial e estratégica da Nexora.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#050706", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <FeedbackProvider>{children}</FeedbackProvider>
      </body>
    </html>
  );
}
