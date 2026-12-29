import { describe, expect, it, vi } from "vitest";
import type { CalculatorSlug } from "../lib/calculatorGuides";
import type { Blog } from "../lib/interface";
import {
  FINANCIAL_GOALS,
  filterFinancialGoals,
  GUIAS_FAQS,
  normalizeGoalFilter,
  resolveFinancialGoalsHub,
} from "../lib/financialGoals";
import { getCalculatorCtaConfig, getLeadMagnetBySlug } from "../lib/leadMagnets";
import { findRecursoById } from "../lib/recursos";
import { buildCollectionPageJsonLd } from "../lib/structuredData";

vi.mock("@/lib/sanity", () => ({
  client: {
    fetch: vi.fn().mockResolvedValue([]),
  },
}));

const ALL_46_CALCULATOR_SLUGS: CalculatorSlug[] = [
  "4x1000",
  "nu",
  "lulo",
  "pibank",
  "global66",
  "bold",
  "rappi",
  "popular",
  "calculadora-de-rentabilidad",
  "calculadora-de-credito",
  "calculadora-de-ahorro",
  "simulador-de-inversion",
  "simulador-de-leasing-y-vivienda",
  "comparador-de-tarjetas",
  "conversor-dolares",
  "calculadora-de-prima-y-cesantias",
  "comprar-o-arrendar-vivienda",
  "calculadora-retencion-y-salario",
  "tarifa-freelance-independientes",
  "topes-declarar-renta",
  "liquidacion-laboral-colombia",
  "pension-colpensiones-vs-rais",
  "gastos-notariales-y-escrituracion",
  "presupuesto-50-30-20-colombia",
  "compra-vehiculo-colombia",
  "inversion-etfs-colombia",
  "compra-de-cartera-colombia",
  "cdt-escalera-colombia",
  "fpv-vs-afc-vs-etf-colombia",
  "costo-real-tarjeta-credito-colombia",
  "abonos-extra-hipoteca-colombia",
  "ganancia-ocasional-e-inmuebles-colombia",
  "libertad-financiera-colombia",
  "inversion-inmueble-arriendo-vs-renta-corta",
  "regimen-simple-vs-ordinario-colombia",
  "fondo-educacion-universitaria-colombia",
  "remesas-pagos-freelancers-colombia",
  "seguro-vida-ahorro-vs-inversion-colombia",
  "credito-educativo-icetex-vs-banco",
  "costo-empleado-vs-prestacion-servicios",
  "credito-dolares-vs-pesos-colombia",
  "impuesto-dividendos-colombia",
  "factoring-vs-credito-rotativo-colombia",
  "incremento-arriendo-ipc-colombia",
  "leasing-renting-vehicular-colombia",
  "cesantias-intereses-retiro-colombia",
];

const MOCK_BLOGS: Blog[] = [
  {
    _id: "g-1",
    _type: "blog",
    title: "Cómo elegir",
    focusTitle: "CDT o cuenta Nu",
    continueTitle: "en Colombia",
    slug: { current: "elegir-cdt-o-cuenta-nu" },
    publishedAt: "2026-11-20T10:00:00Z",
    excerpt: "Comparativa de tasas EA y retención.",
    body: [],
    categories: [
      { _id: "c-1", title: "Economia Hoy", slug: { current: "economia-hoy" } },
      { _id: "c-2", title: "Bancos en Colombia", slug: { current: "bancos-en-colombia" } },
    ],
  },
  {
    _id: "g-2",
    _type: "blog",
    title: "Plan para salir de",
    focusTitle: "deudas y tarjetas",
    continueTitle: "sin pagar usura",
    slug: { current: "plan-salir-de-deudas-tarjetas" },
    publishedAt: "2026-11-18T10:00:00Z",
    excerpt: "Compra de cartera y cuota de manejo $0.",
    body: [],
    categories: [
      { _id: "c-3", title: "Finanzas Personales", slug: { current: "finanzas-personales" } },
      { _id: "c-4", title: "Deudas y créditos", slug: { current: "deudas-y-creditos" } },
    ],
  },
  {
    _id: "g-3",
    _type: "blog",
    title: "Leasing habitacional vs",
    focusTitle: "crédito vivienda VIS",
    continueTitle: "en Colombia",
    slug: { current: "leasing-vs-credito-vivienda-vis" },
    publishedAt: "2026-11-16T10:00:00Z",
    excerpt: "Evalúa UVR, pesos y gastos notariales.",
    body: [],
    categories: [
      { _id: "c-3", title: "Finanzas Personales", slug: { current: "finanzas-personales" } },
      { _id: "c-5", title: "Comprar vivienda", slug: { current: "comprar-vivienda" } },
    ],
  },
  {
    _id: "g-4",
    _type: "blog",
    title: "Evita el",
    focusTitle: "4x1000 y optimiza dólares",
    continueTitle: "con TRM",
    slug: { current: "evita-4x1000-dolares-trm" },
    publishedAt: "2026-11-14T10:00:00Z",
    excerpt: "Cuenta exenta hasta 350 UVT y pagos en USD.",
    body: [],
    categories: [
      { _id: "c-1", title: "Economia Hoy", slug: { current: "economia-hoy" } },
      { _id: "c-6", title: "Impuestos", slug: { current: "impuestos" } },
    ],
  },
];

describe("Hub editorial por meta financiera (/guias)", () => {
  it("cubre las 46 calculadoras exactamente una vez y enlaza a lead magnets y /recursos válidos", () => {
    const mappedSlugs = FINANCIAL_GOALS.flatMap((goal) =>
      goal.calculators.map((calc) => calc.slug),
    );

    expect(new Set(mappedSlugs).size).toBe(46);
    expect(mappedSlugs).toHaveLength(46);
    for (const slug of ALL_46_CALCULATOR_SLUGS) {
      expect(mappedSlugs).toContain(slug);
    }

    for (const goal of FINANCIAL_GOALS) {
      const ctaConfig = getCalculatorCtaConfig(goal.leadMagnetCtaId);
      expect(getLeadMagnetBySlug(ctaConfig.leadMagnetSlug)).toBeDefined();

      const productId = goal.proHighlightHref.split("#")[1];
      expect(findRecursoById(productId)).toBeDefined();
      expect(goal.subcategories.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("resuelve artículos relevantes por meta y permite filtrar por meta específica", () => {
    const resolved = resolveFinancialGoalsHub(MOCK_BLOGS, 2);
    expect(resolved).toHaveLength(4);

    expect(resolved[0].articles[0].href).toBe("/economia-hoy/elegir-cdt-o-cuenta-nu");
    expect(resolved[1].articles[0].href).toBe("/finanzas-personales/plan-salir-de-deudas-tarjetas");
    expect(resolved[2].articles[0].href).toBe("/finanzas-personales/leasing-vs-credito-vivienda-vis");
    expect(resolved[3].articles[0].href).toBe("/economia-hoy/evita-4x1000-dolares-trm");

    expect(normalizeGoalFilter("comprar-vivienda")).toBe("comprar-vivienda");
    expect(normalizeGoalFilter("inexistente")).toBe("all");

    const onlyHousing = filterFinancialGoals(resolved, "comprar-vivienda");
    expect(onlyHousing).toHaveLength(1);
    expect(onlyHousing[0].id).toBe("comprar-vivienda");
  });

  it("emite JSON-LD CollectionPage + BreadcrumbList + ItemList + FAQPage para /guias", () => {
    const jsonLd = buildCollectionPageJsonLd({
      name: "Guías Financieras por Meta en Colombia",
      description: "Hub por meta financiera",
      path: "/guias",
      items: [{ name: "Comparador", url: "/calculadoras/calculadora-de-rentabilidad" }],
      faqs: GUIAS_FAQS,
    });

    const graph = jsonLd["@graph"] as Array<{ "@type": string; mainEntity?: unknown[] }>;
    expect(graph.map((node) => node["@type"])).toEqual([
      "BreadcrumbList",
      "CollectionPage",
      "ItemList",
      "FAQPage",
    ]);
    const faqNode = graph.find((node) => node["@type"] === "FAQPage");
    expect(faqNode?.mainEntity).toHaveLength(GUIAS_FAQS.length);
  });
});
