import type { Metadata, Viewport } from "next";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/inter";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingContact } from "@/components/FloatingContact";
import { Preloader } from "@/components/Preloader";
import { Providers } from "@/components/Providers";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Infinity Containers — Soluções sem limites", template: "%s | Infinity Containers" },
  description: SITE.description,
  keywords: ["container", "venda de container", "locação de container", "container 20 dry", "container 40 dry", "high cube", "reefer", "container lanchonete", "container escritório", "projetos em container"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE.name,
    title: "Infinity Containers — Soluções sem limites",
    description: SITE.description,
    images: [{ url: "/img/banner-servicos.jpg", width: 1254, height: 1254 }],
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#071B3B", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: SITE.name,
  slogan: SITE.slogan,
  description: SITE.description,
  url: SITE.url,
  image: `${SITE.url}/img/logo-original.jpg`,
  telephone: "+55-13-99633-2305",
  sameAs: [SITE.instagram],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white">
          Pular para o conteúdo
        </a>
        <Providers>
          <Preloader />
          <Header />
          <main id="conteudo">{children}</main>
          <Footer />
          <FloatingContact />
        </Providers>
      </body>
    </html>
  );
}
