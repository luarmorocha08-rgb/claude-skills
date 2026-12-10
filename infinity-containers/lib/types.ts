export type ArtKind =
  | "dry20" | "dry40" | "hc" | "reefer"
  | "lanchonete" | "mercadinho" | "kitnet" | "banheiro"
  | "almoxarifado" | "barbearia" | "escritorio" | "comercial";

export type Group = "tradicional" | "personalizado";

export type Category = { id?: string; slug: string; name: string; group: Group; sort: number };

export type Product = {
  id?: string;
  slug: string;
  name: string;
  category: string; // category slug
  summary: string;
  description: string;
  dimensions: string | null;
  features: string[];
  applications: string[];
  for_sale: boolean;
  for_rent: boolean;
  price: string | null;
  images: string[];
  art: ArtKind;
  published: boolean;
  sort: number;
};

export type Project = {
  id?: string;
  slug: string;
  title: string;
  type: string;
  summary: string;
  description: string;
  images: string[];
  art: ArtKind;
  published: boolean;
  sort: number;
};

export type GalleryItem = {
  id?: string;
  title: string;
  category: string;
  image: string | null;
  art: ArtKind | null;
  sort: number;
};

export type City = { id?: string; name: string; state: string; lat: number; lng: number; note: string | null };

export type Stat = { id?: string; label: string; value: number; suffix: string | null; sort: number };
