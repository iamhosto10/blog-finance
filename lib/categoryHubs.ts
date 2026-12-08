import type { ArticleSectionPath, LeadMagnetSlug } from "@/lib/articleCta";
import type { Blog } from "@/lib/interface";
import { formatArticleTitle, type CollectionItemEntry } from "@/lib/structuredData";

export interface CategoryHubSubcategory {
  slug: string;
  label: string;
  href: string;
}

export interface CategoryHubCalculator {
  label: string;
  href: string;
  description: string;
}

export interface CategoryHubConfig {
  sectionPath: ArticleSectionPath;
  sectionTitle: string;
  badge: string;
  headline: string;
  description: string;
  leadMagnetSlug: LeadMagnetSlug;
  subscribeSource: string;
  buttonLabel: string;
  proProductId: string;
  proHref: string;
  proLabel: string;
  subcategories: CategoryHubSubcategory[];
  recommendedCalculators: CategoryHubCalculator[];
}

export const CATEGORY_HUB_CONFIGS: Record<ArticleSectionPath, CategoryHubConfig> = {
  "economia-hoy": {
    sectionPath: "economia-hoy",
    sectionTitle: "Economía Hoy",
    badge: "Hub Economía Hoy · Colombia",
    headline: "Descarga gratis la Comparativa CDT vs. Cuenta Remunerada",
    description:
      "Convierte las noticias de tasas de interés, bancos e impuestos en decisiones reales: compara retención (4% vs. 7%) y 4x1000 en Excel o Google Sheets.",
    leadMagnetSlug: "comparativa-cdt-vs-cuenta-remunerada-colombia",
    subscribeSource: "hub_economia_hoy_cdt_lead",
    buttonLabel: "Descargar comparador CDT (.CSV)",
    proProductId: "plantilla-finanzas-colombia",
    proHref: "/recursos?producto=plantilla-finanzas-colombia#plantilla-finanzas-colombia",
    proLabel: "Plantilla Maestra Finanzas PRO ($39.000 COP)",
    subcategories: [
      {
        slug: "bancos-en-colombia",
        label: "Bancos en Colombia",
        href: "/economia-hoy/bancos-en-colombia",
      },
      {
        slug: "tasas-de-interes",
        label: "Tasas de interés",
        href: "/economia-hoy/tasas-de-interes",
      },
      {
        slug: "impuestos",
        label: "Impuestos",
        href: "/economia-hoy/impuestos",
      },
      {
        slug: "economia-del-pais",
        label: "Economía del país",
        href: "/economia-hoy/economia-del-pais",
      },
      {
        slug: "regulaciones",
        label: "Regulaciones",
        href: "/economia-hoy/regulaciones",
      },
      {
        slug: "cripto-y-nuevas-tecnologias",
        label: "Cripto y nuevas tecnologías",
        href: "/economia-hoy/cripto-y-nuevas-tecnologias",
      },
    ],
    recommendedCalculators: [
      {
        label: "Mejor Cuenta Remunerada Hoy",
        href: "/calculadoras/calculadora-de-rentabilidad",
        description: "Compara Nu, Lulo, Pibank, Bold, Global66, Rappi y Banco Popular tras retención.",
      },
      {
        label: "Calculadora 4x1000 y 350 UVT",
        href: "/calculadoras/4x1000",
        description: "Calcula el GMF (0,4%) y cuándo te conviene exonerar tu cuenta principal.",
      },
      {
        label: "Conversor Dólar TRM Hoy",
        href: "/calculadoras/conversor-dolares",
        description: "Convierte USD a COP con tasa oficial TRM y evita sobrecostos cambiarios.",
      },
    ],
  },
  "finanzas-personales": {
    sectionPath: "finanzas-personales",
    sectionTitle: "Finanzas Personales",
    badge: "Hub Finanzas Personales · Colombia",
    headline: "Descarga gratis la Plantilla 50/30/20 + Control de 4x1000",
    description:
      "Organiza tus quincenas, primas, cesantías y fondo de emergencia en Excel o Google Sheets sin pelear con fórmulas.",
    leadMagnetSlug: "guia-presupuesto-50-30-20-colombia",
    subscribeSource: "hub_finanzas_personales_presupuesto_lead",
    buttonLabel: "Descargar plantilla 50/30/20 (.CSV)",
    proProductId: "kit-comprador-vivienda",
    proHref: "/recursos?producto=kit-comprador-vivienda#kit-comprador-vivienda",
    proLabel: "Ver Kit Vivienda y Plantilla PRO ($39.000 COP)",
    subcategories: [
      {
        slug: "ahorro-y-presupuesto",
        label: "Ahorro y presupuesto",
        href: "/finanzas-personales/ahorro-y-presupuesto",
      },
      {
        slug: "comprar-vivienda",
        label: "Comprar vivienda",
        href: "/finanzas-personales/comprar-vivienda",
      },
      {
        slug: "deudas-y-creditos",
        label: "Deudas y créditos",
        href: "/finanzas-personales/deudas-y-creditos",
      },
      {
        slug: "inversion",
        label: "Inversión",
        href: "/finanzas-personales/inversion",
      },
      {
        slug: "educacion-financiera",
        label: "Educación financiera",
        href: "/finanzas-personales/educacion-financiera",
      },
      {
        slug: "finanzas-en-pareja",
        label: "Finanzas en pareja",
        href: "/finanzas-personales/finanzas-en-pareja",
      },
    ],
    recommendedCalculators: [
      {
        label: "Calculadora de Ahorro",
        href: "/calculadoras/calculadora-de-ahorro",
        description: "Proyecta tus metas con interés compuesto y aportes mensuales en COP.",
      },
      {
        label: "Simulador Leasing y Vivienda",
        href: "/calculadoras/simulador-de-leasing-y-vivienda",
        description: "Calcula cuota inicial, gastos de cierre y crédito VIS/No VIS.",
      },
      {
        label: "Calculadora de Crédito",
        href: "/calculadoras/calculadora-de-credito",
        description: "Evalúa cuotas, intereses totales y ahorro haciendo compra de cartera.",
      },
    ],
  },
  "tips-financieros": {
    sectionPath: "tips-financieros",
    sectionTitle: "Tips Financieros",
    badge: "Hub Tips Financieros · Colombia",
    headline: "Descarga gratis el Plan de Salida de Deudas y Control de Tarjetas",
    description:
      "Lista tus tarjetas, cuotas de manejo y tasas EA para pagar menos intereses con método Avalancha o Bola de Nieve.",
    leadMagnetSlug: "plan-salida-deudas-y-tarjetas-colombia",
    subscribeSource: "hub_tips_financieros_tarjetas_lead",
    buttonLabel: "Descargar plan de tarjetas (.CSV)",
    proProductId: "diagnostico-financiero-1a1",
    proHref: "/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1",
    proLabel: "Agendar Diagnóstico Financiero 1-a-1 ($110.000 COP)",
    subcategories: [
      {
        slug: "cajeros-y-bancos",
        label: "Cajeros y bancos",
        href: "/tips-financieros/cajeros-y-bancos",
      },
      {
        slug: "compras-y-ahorro-diario",
        label: "Compras y ahorro diario",
        href: "/tips-financieros/compras-y-ahorro-diario",
      },
      {
        slug: "historial-crediticio",
        label: "Historial crediticio",
        href: "/tips-financieros/historial-crediticio",
      },
      {
        slug: "manejo-de-dinero-en-el-extranjero",
        label: "Dinero en el extranjero",
        href: "/tips-financieros/manejo-de-dinero-en-el-extranjero",
      },
      {
        slug: "apps-y-herramientas-utiles",
        label: "Apps y herramientas",
        href: "/tips-financieros/apps-y-herramientas-utiles",
      },
      {
        slug: "seguridad-financiera",
        label: "Seguridad financiera",
        href: "/tips-financieros/seguridad-financiera",
      },
    ],
    recommendedCalculators: [
      {
        label: "Comparador de 20 Tarjetas",
        href: "/calculadoras/comparador-de-tarjetas",
        description: "Filtra tarjetas sin cuota de manejo, cashback, millas y tasas EA vigentes.",
      },
      {
        label: "Conversor Dólar TRM Hoy",
        href: "/calculadoras/conversor-dolares",
        description: "Estima compras y suscripciones en USD sin sobrecostos ocultos.",
      },
      {
        label: "Calculadora 4x1000",
        href: "/calculadoras/4x1000",
        description: "Controla retiros, transferencias y tu cuenta exenta hasta 350 UVT.",
      },
    ],
  },
};

export function getCategoryHubConfig(sectionPath: ArticleSectionPath): CategoryHubConfig {
  return CATEGORY_HUB_CONFIGS[sectionPath];
}

/**
 * Construye los elementos de `ItemList` en JSON-LD a partir de los artículos visibles en un hub o subcategoría.
 */
export function buildArticleCollectionItems(
  blogs: Blog[] | null | undefined,
  fallbackSectionPath: ArticleSectionPath,
  limit = 10,
): CollectionItemEntry[] {
  return (blogs ?? [])
    .slice(0, limit)
    .filter((post) => Boolean(post?.slug?.current))
    .map((post) => ({
      name: formatArticleTitle(post),
      url: `/${post.categories?.[0]?.slug?.current || fallbackSectionPath}/${post.slug.current}`,
      description: post.excerpt,
    }));
}
