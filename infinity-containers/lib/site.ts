export const SITE = {
  name: "Infinity Containers",
  slogan: "Soluções sem limites.",
  closing: "Infinity Containers — sempre ao seu lado.",
  description:
    "Venda, locação, transporte e projetos personalizados em containers. Containers Dry, High Cube, Reefer e soluções sob medida para comércio, obras e moradia.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  whatsappLink: "https://wa.me/message/CSY237UZ7Y7NH1",
  whatsappNumber: "5513996332305",
  whatsappDisplay: "+55 13 99633-2305",
  instagram: "https://www.instagram.com/infinitycontainers/",
  instagramHandle: "@infinitycontainers",
  logo: "/img/logo-full.png",
};

export const NAV = [
  { href: "/", label: "Início" },
  { href: "/containers", label: "Containers" },
  { href: "/projetos-personalizados", label: "Projetos personalizados" },
  { href: "/venda-e-locacao", label: "Venda e locação" },
  { href: "/transporte", label: "Transporte" },
  { href: "/sobre-nos", label: "Sobre nós" },
  { href: "/contato", label: "Contato" },
];

export const QUOTE_HREF = "/contato#orcamento";

export function waText(message: string) {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const WA = {
  venda: waText("Olá, Infinity Containers! Tenho interesse em COMPRAR um container. Podem me passar modelos disponíveis e condições?"),
  locacao: waText("Olá, Infinity Containers! Tenho interesse em ALUGAR um container. Podem me passar disponibilidade e condições?"),
  projeto: waText("Olá, Infinity Containers! Quero desenvolver um PROJETO PERSONALIZADO em container. Podemos conversar?"),
  transporte: waText("Olá, Infinity Containers! Gostaria de informações sobre TRANSPORTE e entrega de containers."),
  produto: (name: string) =>
    waText(`Olá, Infinity Containers! Gostaria de consultar preço e disponibilidade do modelo: ${name}.`),
  regiao: (city: string) =>
    waText(`Olá, Infinity Containers! Vocês realizam entregas em ${city}? Gostaria de consultar a disponibilidade.`),
};
