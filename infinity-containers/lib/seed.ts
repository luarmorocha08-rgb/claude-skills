/**
 * Conteúdo inicial usado enquanto o Supabase não estiver configurado (ou vazio).
 * Preços, dimensões e especificações técnicas ficam em branco de propósito:
 * devem ser preenchidos pelo administrador no painel /admin.
 */
import type { Category, GalleryItem, Product, Project } from "./types";

export const seedCategories: Category[] = [
  { slug: "20-dry", name: "Container 20 Dry", group: "tradicional", sort: 1 },
  { slug: "40-dry", name: "Container 40 Dry", group: "tradicional", sort: 2 },
  { slug: "high-cube", name: "Container High Cube", group: "tradicional", sort: 3 },
  { slug: "reefer", name: "Container Reefer", group: "tradicional", sort: 4 },
  { slug: "lanchonete", name: "Lanchonete", group: "personalizado", sort: 5 },
  { slug: "mercadinho", name: "Mercadinho", group: "personalizado", sort: 6 },
  { slug: "kitnet", name: "Kitnet", group: "personalizado", sort: 7 },
  { slug: "banheiro", name: "Banheiro", group: "personalizado", sort: 8 },
  { slug: "almoxarifado", name: "Almoxarifado", group: "personalizado", sort: 9 },
  { slug: "barbearia", name: "Barbearia", group: "personalizado", sort: 10 },
  { slug: "escritorio", name: "Escritório", group: "personalizado", sort: 11 },
];

const base = { dimensions: null, features: [], price: null, images: [], published: true };

export const seedProducts: Product[] = [
  {
    ...base, slug: "container-20-dry", name: "Container 20 Dry", category: "20-dry", art: "dry20", sort: 1,
    for_sale: true, for_rent: true,
    summary: "O formato mais versátil para armazenagem e para iniciar projetos compactos.",
    description: "Container marítimo padrão de 20 pés, indicado para armazenagem segura e como base para projetos personalizados de pequeno porte.",
    applications: ["Armazenagem", "Canteiro de obras", "Base para projetos compactos"],
  },
  {
    ...base, slug: "container-40-dry", name: "Container 40 Dry", category: "40-dry", art: "dry40", sort: 2,
    for_sale: true, for_rent: true,
    summary: "Mais espaço útil para estoques maiores e projetos amplos.",
    description: "Container marítimo de 40 pés para quem precisa de maior volume interno, seja para armazenagem ou para projetos comerciais e residenciais.",
    applications: ["Estoque e logística", "Projetos comerciais", "Módulos residenciais"],
  },
  {
    ...base, slug: "container-high-cube", name: "Container High Cube", category: "high-cube", art: "hc", sort: 3,
    for_sale: true, for_rent: true,
    summary: "Altura extra para mais conforto em projetos habitáveis e comerciais.",
    description: "Versão com altura ampliada em relação ao Dry padrão, muito procurada para projetos em que pé-direito e conforto fazem diferença.",
    applications: ["Kitnets e moradias", "Escritórios", "Lojas e showrooms"],
  },
  {
    ...base, slug: "container-reefer", name: "Container Reefer", category: "reefer", art: "reefer", sort: 4,
    for_sale: true, for_rent: false,
    summary: "Estrutura isolada, ideal para câmaras e conforto térmico.",
    description: "Container com isolamento térmico de fábrica. Excelente base para câmaras frias e projetos que exigem maior controle de temperatura.",
    applications: ["Câmara fria", "Projetos com isolamento térmico", "Armazenagem refrigerada"],
  },
  {
    ...base, slug: "container-lanchonete", name: "Container Lanchonete", category: "lanchonete", art: "lanchonete", sort: 5,
    for_sale: true, for_rent: false,
    summary: "Seu ponto de alimentação pronto para atender, com balcão e janela de serviço.",
    description: "Projeto personalizado para food service: janela de atendimento, balcão e estrutura preparada para o seu cardápio.",
    applications: ["Lanchonetes", "Food parks", "Eventos"],
  },
  {
    ...base, slug: "container-mercadinho", name: "Container Mercadinho", category: "mercadinho", art: "mercadinho", sort: 6,
    for_sale: true, for_rent: false,
    summary: "Comércio de bairro com montagem rápida e visual moderno.",
    description: "Estrutura comercial pensada para mercadinhos e conveniências, com fachada atrativa e espaço planejado para exposição.",
    applications: ["Mercadinhos", "Conveniências", "Condomínios"],
  },
  {
    ...base, slug: "container-kitnet", name: "Container Kitnet", category: "kitnet", art: "kitnet", sort: 7,
    for_sale: true, for_rent: false,
    summary: "Moradia compacta, funcional e pronta para renda ou uso próprio.",
    description: "Módulo habitável com ambientes planejados, ideal para investimento em locação ou para moradia compacta.",
    applications: ["Investimento em aluguel", "Moradia compacta", "Alojamentos"],
  },
  {
    ...base, slug: "container-banheiro", name: "Container Banheiro", category: "banheiro", art: "banheiro", sort: 8,
    for_sale: true, for_rent: true,
    summary: "Módulo sanitário para obras, eventos e estabelecimentos.",
    description: "Container adaptado como banheiro, com divisões e acabamentos definidos conforme a necessidade do projeto.",
    applications: ["Canteiros de obras", "Eventos", "Estabelecimentos"],
  },
  {
    ...base, slug: "container-almoxarifado", name: "Container Almoxarifado", category: "almoxarifado", art: "almoxarifado", sort: 9,
    for_sale: true, for_rent: true,
    summary: "Organização e segurança para ferramentas, materiais e estoque.",
    description: "Container preparado para armazenar materiais com organização, ideal para obras, indústrias e operações temporárias.",
    applications: ["Obras", "Indústrias", "Operações temporárias"],
  },
  {
    ...base, slug: "container-barbearia", name: "Container Barbearia", category: "barbearia", art: "barbearia", sort: 10,
    for_sale: true, for_rent: false,
    summary: "Um espaço com personalidade para o seu negócio de beleza.",
    description: "Projeto personalizado para barbearias e salões, com fachada envidraçada e layout pensado para o atendimento.",
    applications: ["Barbearias", "Salões", "Estúdios"],
  },
  {
    ...base, slug: "container-escritorio", name: "Container Escritório", category: "escritorio", art: "escritorio", sort: 11,
    for_sale: true, for_rent: true,
    summary: "Escritório pronto para obra, pátio ou operação comercial.",
    description: "Ambiente de trabalho modular, com janelas, porta e acabamento conforme a necessidade da sua operação.",
    applications: ["Canteiros de obras", "Pátios e portarias", "Escritórios comerciais"],
  },
];

const p = (slug: string, title: string, type: string, art: Project["art"], summary: string, sort: number): Project => ({
  slug, title, type, art, summary, sort, images: [], published: true,
  description: `${summary} Cada projeto é desenvolvido a partir da necessidade do cliente: layout, acabamentos, instalações e identidade visual são definidos em conjunto com a nossa equipe.`,
});

export const seedProjects: Project[] = [
  p("lanchonete", "Lanchonete em container", "Lanchonete", "lanchonete", "Janela de atendimento, balcão e estrutura pronta para o seu cardápio.", 1),
  p("mercadinho", "Mercadinho em container", "Mercadinho", "mercadinho", "Comércio de proximidade com montagem rápida e fachada marcante.", 2),
  p("escritorio", "Escritório modular", "Escritório", "escritorio", "Espaço de trabalho funcional para obras, pátios e empresas.", 3),
  p("barbearia", "Barbearia em container", "Barbearia", "barbearia", "Um ponto com identidade própria para o seu negócio.", 4),
  p("kitnet", "Kitnet em container", "Kitnet", "kitnet", "Moradia compacta e planejada, ideal para renda.", 5),
  p("banheiro", "Módulo banheiro", "Banheiro", "banheiro", "Estrutura sanitária para obras, eventos e comércios.", 6),
  p("comercial", "Loja e showroom", "Comercial", "comercial", "Fachadas envidraçadas para expor produtos e marcas.", 7),
  p("almoxarifado", "Almoxarifado organizado", "Estruturas personalizadas", "almoxarifado", "Armazenagem segura com organização interna sob medida.", 8),
];

export const seedGallery: GalleryItem[] = [
  { title: "Transporte de container", category: "Entregas", image: "/img/hero-truck.jpg", art: null, sort: 1 },
  { title: "Lanchonete", category: "Projetos", image: null, art: "lanchonete", sort: 2 },
  { title: "Container 40 Dry", category: "Containers", image: null, art: "dry40", sort: 3 },
  { title: "Escritório", category: "Projetos", image: null, art: "escritorio", sort: 4 },
  { title: "Container High Cube", category: "Containers", image: null, art: "hc", sort: 5 },
  { title: "Barbearia", category: "Projetos", image: null, art: "barbearia", sort: 6 },
  { title: "Container Reefer", category: "Containers", image: null, art: "reefer", sort: 7 },
  { title: "Mercadinho", category: "Projetos", image: null, art: "mercadinho", sort: 8 },
];
