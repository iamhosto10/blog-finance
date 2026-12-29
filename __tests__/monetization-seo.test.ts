import { describe, expect, it, vi } from "vitest";
import {
  CALCULATOR_CTA_CONFIG,
  FREE_LEAD_MAGNET_OPTIONS,
  getCalculatorCtaConfig,
  getLeadMagnetBySlug,
  type CalculatorCtaId,
} from "../lib/leadMagnets";
import {
  buildArticleJsonLd,
  buildBankFinancialProductNode,
  buildCalculatorJsonLd,
  buildCardComparisonJsonLd,
  buildCollectionPageJsonLd,
  buildInstitutionalPageJsonLd,
  buildInstitutionalPageMetadata,
  buildRentabilidadComparisonJsonLd,
  buildSubcategoryMetadata,
  buildWebSiteJsonLd,
  formatArticleTitle,
  SITE_URL,
} from "../lib/structuredData";
import { findRecursoById } from "../lib/recursos";
import {
  buildBankPageCopy,
  estimateMonthlyExample,
  formatEaRangeLabel,
  formatRentabilidadCardInterest,
  formatSelectedRateLabel,
} from "../lib/profitabilityCopy";
import { isSafeExternalUrl } from "../lib/affiliates";
import { CALCULATOR_FAQS, type NonBankCalculatorFaqKey } from "../lib/calculatorFaqs";
import { GET as getFileRoute } from "../app/api/files/[slug]/route";
import type { Blog, Card } from "../lib/interface";

vi.mock("@/lib/sanity", () => ({
  client: {
    fetch: vi.fn().mockResolvedValue(null),
    patch: vi.fn(),
  },
}));

describe("Lead Magnets y /api/files/[slug]", () => {
  it("genera CSV UTF-8 con BOM y contenido real para presupuesto 50/30/20 + 4x1000 y vivienda VIS", () => {
    const presupuesto = getLeadMagnetBySlug("guia-presupuesto-50-30-20-colombia");
    expect(presupuesto).toBeDefined();
    const csvPresupuesto = presupuesto!.buildContent();
    expect(csvPresupuesto.startsWith("\uFEFF")).toBe(true);
    expect(csvPresupuesto).toContain("50/30/20");
    expect(csvPresupuesto).toContain("4x1000");
    expect(csvPresupuesto).toContain("350 UVT");

    const vivienda = getLeadMagnetBySlug("checklist-vivienda-vis-colombia");
    expect(vivienda).toBeDefined();
    const csvVivienda = vivienda!.buildContent();
    expect(csvVivienda.startsWith("\uFEFF")).toBe(true);
    expect(csvVivienda).toContain("Leasing Habitacional");
    expect(csvVivienda).toContain("Boleta fiscal");

    const deudas = getLeadMagnetBySlug("plan-salida-deudas-y-tarjetas-colombia");
    expect(deudas).toBeDefined();
    const csvDeudas = deudas!.buildContent();
    expect(csvDeudas.startsWith("\uFEFF")).toBe(true);
    expect(csvDeudas).toContain("TARJETAS DE CRÉDITO");
    expect(csvDeudas).toContain("BOLA DE NIEVE");

    const cdtVsCuenta = getLeadMagnetBySlug("comparativa-cdt-vs-cuenta-remunerada-colombia");
    expect(cdtVsCuenta).toBeDefined();
    const csvCdt = cdtVsCuenta!.buildContent();
    expect(csvCdt.startsWith("\uFEFF")).toBe(true);
    expect(csvCdt).toContain("CDT");
    expect(csvCdt).toContain("Cuenta Remunerada");
    expect(csvCdt).toContain("4x1000");

    const prima = getLeadMagnetBySlug("guia-prima-y-cesantias-colombia");
    expect(prima).toBeDefined();
    const csvPrima = prima!.buildContent();
    expect(csvPrima.startsWith("\uFEFF")).toBe(true);
    expect(csvPrima).toContain("PRIMA DE SERVICIOS");
    expect(csvPrima).toContain("CESANTÍAS");

    const retencion = getLeadMagnetBySlug("guia-retencion-y-salario-colombia");
    expect(retencion).toBeDefined();
    const csvRetencion = retencion!.buildContent();
    expect(csvRetencion.startsWith("\uFEFF")).toBe(true);
    expect(csvRetencion).toContain("RETENCIÓN EN LA FUENTE");
    expect(csvRetencion).toContain("52374");

    const freelance = getLeadMagnetBySlug("guia-tarifa-freelance-pila-colombia");
    expect(freelance).toBeDefined();
    const csvFreelance = freelance!.buildContent();
    expect(csvFreelance.startsWith("\uFEFF")).toBe(true);
    expect(csvFreelance).toContain("PILA INDEPENDIENTES");
    expect(csvFreelance).toContain("1750905");

    const renta = getLeadMagnetBySlug("guia-topes-declarar-renta-colombia");
    expect(renta).toBeDefined();
    const csvRenta = renta!.buildContent();
    expect(csvRenta.startsWith("\uFEFF")).toBe(true);
    expect(csvRenta).toContain("DECLARACIÓN DE RENTA");
    expect(csvRenta).toContain("49.799");
    expect(csvRenta).toContain("224095500");

    const liquidacion = getLeadMagnetBySlug("guia-liquidacion-laboral-colombia");
    expect(liquidacion).toBeDefined();
    const csvLiquidacion = liquidacion!.buildContent();
    expect(csvLiquidacion.startsWith("\uFEFF")).toBe(true);
    expect(csvLiquidacion).toContain("LIQUIDACIÓN LABORAL");
    expect(csvLiquidacion).toContain("Art. 64 CST");

    const pension = getLeadMagnetBySlug("guia-pension-colpensiones-vs-rais-colombia");
    expect(pension).toBeDefined();
    const csvPension = pension!.buildContent();
    expect(csvPension.startsWith("\uFEFF")).toBe(true);
    expect(csvPension).toContain("COLPENSIONES VS. RAIS");
    expect(csvPension).toContain("2,3 SMMLV");

    const vehiculo = getLeadMagnetBySlug("guia-compra-vehiculo-colombia");
    expect(vehiculo).toBeDefined();
    const csvVehiculo = vehiculo!.buildContent();
    expect(csvVehiculo.startsWith("\uFEFF")).toBe(true);
    expect(csvVehiculo).toContain("VEHÍCULO EN COLOMBIA");
    expect(csvVehiculo).toContain("SOAT");

    const etfs = getLeadMagnetBySlug("guia-inversion-etfs-colombia");
    expect(etfs).toBeDefined();
    const csvEtfs = etfs!.buildContent();
    expect(csvEtfs.startsWith("\uFEFF")).toBe(true);
    expect(csvEtfs).toContain("ETFS Y ACCIONES");
    expect(csvEtfs).toContain("Art. 36-1 ET");

    const cartera = getLeadMagnetBySlug("guia-compra-cartera-colombia");
    expect(cartera).toBeDefined();
    const csvCartera = cartera!.buildContent();
    expect(csvCartera.startsWith("\uFEFF")).toBe(true);
    expect(csvCartera).toContain("COMPRA DE CARTERA");

    const cdtEscalera = getLeadMagnetBySlug("guia-cdt-escalera-colombia");
    expect(cdtEscalera).toBeDefined();
    const csvCdtEscalera = cdtEscalera!.buildContent();
    expect(csvCdtEscalera.startsWith("\uFEFF")).toBe(true);
    expect(csvCdtEscalera).toContain("ESCALERA DE CDTs");

    const fpvAfc = getLeadMagnetBySlug("guia-fpv-afc-vs-etf-colombia");
    expect(fpvAfc).toBeDefined();
    const csvFpvAfc = fpvAfc!.buildContent();
    expect(csvFpvAfc.startsWith("\uFEFF")).toBe(true);
    expect(csvFpvAfc).toContain("FPV VS. CUENTA AFC VS. ETF");

    const costoTarjeta = getLeadMagnetBySlug("guia-costo-real-tarjeta-colombia");
    expect(costoTarjeta).toBeDefined();
    const csvCostoTarjeta = costoTarjeta!.buildContent();
    expect(csvCostoTarjeta.startsWith("\uFEFF")).toBe(true);
    expect(csvCostoTarjeta).toContain("USURA SFC");

    const abonosHipoteca = getLeadMagnetBySlug("guia-abonos-extra-hipoteca-colombia");
    expect(abonosHipoteca).toBeDefined();
    const csvAbonos = abonosHipoteca!.buildContent();
    expect(csvAbonos.startsWith("\uFEFF")).toBe(true);
    expect(csvAbonos).toContain("HIPOTECA");

    const gananciaOcasional = getLeadMagnetBySlug("guia-ganancia-ocasional-colombia");
    expect(gananciaOcasional).toBeDefined();
    const csvGanancia = gananciaOcasional!.buildContent();
    expect(csvGanancia.startsWith("\uFEFF")).toBe(true);
    expect(csvGanancia).toContain("GANANCIA OCASIONAL");

    const libertadFinanciera = getLeadMagnetBySlug("guia-libertad-financiera-colombia");
    expect(libertadFinanciera).toBeDefined();
    const csvLibertad = libertadFinanciera!.buildContent();
    expect(csvLibertad.startsWith("\uFEFF")).toBe(true);
    expect(csvLibertad).toContain("LIBERTAD FINANCIERA");

    const inversionInmueble = getLeadMagnetBySlug("guia-inversion-inmueble-arriendo-colombia");
    expect(inversionInmueble).toBeDefined();
    const csvInmueble = inversionInmueble!.buildContent();
    expect(csvInmueble.startsWith("\uFEFF")).toBe(true);
    expect(csvInmueble).toContain("INVERSION INMUEBLE");

    const regimenSimple = getLeadMagnetBySlug("guia-regimen-simple-vs-ordinario-colombia");
    expect(regimenSimple).toBeDefined();
    const csvRst = regimenSimple!.buildContent();
    expect(csvRst.startsWith("\uFEFF")).toBe(true);
    expect(csvRst).toContain("RÉGIMEN SIMPLE");

    const fondoEducacion = getLeadMagnetBySlug("guia-fondo-educacion-colombia");
    expect(fondoEducacion).toBeDefined();
    const csvEducacion = fondoEducacion!.buildContent();
    expect(csvEducacion.startsWith("\uFEFF")).toBe(true);
    expect(csvEducacion).toContain("FONDO DE EDUCACIÓN");

    const remesas = getLeadMagnetBySlug("guia-remesas-freelancers-colombia");
    expect(remesas).toBeDefined();
    const csvRemesas = remesas!.buildContent();
    expect(csvRemesas.startsWith("\uFEFF")).toBe(true);
    expect(csvRemesas).toContain("REMESAS Y PAGOS FREELANCERS");

    const seguroVida = getLeadMagnetBySlug("guia-seguro-vida-ahorro-vs-inversion-colombia");
    expect(seguroVida).toBeDefined();
    const csvSeguro = seguroVida!.buildContent();
    expect(csvSeguro.startsWith("\uFEFF")).toBe(true);
    expect(csvSeguro).toContain("SEGURO DE VIDA CON AHORRO");

    const creditoEdu = getLeadMagnetBySlug("guia-credito-educativo-icetex-colombia");
    expect(creditoEdu).toBeDefined();
    const csvCreditoEdu = creditoEdu!.buildContent();
    expect(csvCreditoEdu.startsWith("\uFEFF")).toBe(true);
    expect(csvCreditoEdu).toContain("CRÉDITO EDUCATIVO ICETEX");

    const costoEmpleado = getLeadMagnetBySlug("guia-costo-empleado-vs-servicios-colombia");
    expect(costoEmpleado).toBeDefined();
    const csvCostoEmpleado = costoEmpleado!.buildContent();
    expect(csvCostoEmpleado.startsWith("\uFEFF")).toBe(true);
    expect(csvCostoEmpleado).toContain("COSTO DE CONTRATAR UN EMPLEADO");

    const creditoUsd = getLeadMagnetBySlug("guia-credito-usd-vs-cop-colombia");
    expect(creditoUsd).toBeDefined();
    const csvCreditoUsd = creditoUsd!.buildContent();
    expect(csvCreditoUsd.startsWith("\uFEFF")).toBe(true);
    expect(csvCreditoUsd).toContain("DÓLARES (USD) VS. PESOS (COP)");

    const dividendos = getLeadMagnetBySlug("guia-impuesto-dividendos-colombia");
    expect(dividendos).toBeDefined();
    const csvDividendos = dividendos!.buildContent();
    expect(csvDividendos.startsWith("\uFEFF")).toBe(true);
    expect(csvDividendos).toContain("DIVIDENDOS EN COLOMBIA");

    const factoring = getLeadMagnetBySlug("guia-factoring-vs-credito-pyme-colombia");
    expect(factoring).toBeDefined();
    const csvFactoring = factoring!.buildContent();
    expect(csvFactoring.startsWith("\uFEFF")).toBe(true);
    expect(csvFactoring).toContain("FACTORING VS. CRÉDITO ROTATIVO");

    const arriendoIpc = getLeadMagnetBySlug("guia-incremento-arriendo-ipc-colombia");
    expect(arriendoIpc).toBeDefined();
    const csvArriendoIpc = arriendoIpc!.buildContent();
    expect(csvArriendoIpc.startsWith("\uFEFF")).toBe(true);
    expect(csvArriendoIpc).toContain("LEY 820 DE 2003");

    const leasingVehicular = getLeadMagnetBySlug("guia-leasing-renting-vehicular-colombia");
    expect(leasingVehicular).toBeDefined();
    const csvLeasingVehicular = leasingVehicular!.buildContent();
    expect(csvLeasingVehicular.startsWith("\uFEFF")).toBe(true);
    expect(csvLeasingVehicular).toContain("RENTING VEHICULAR");

    const cesantiasRetiro = getLeadMagnetBySlug("guia-cesantias-retiro-inteligente-colombia");
    expect(cesantiasRetiro).toBeDefined();
    const csvCesantiasRetiro = cesantiasRetiro!.buildContent();
    expect(csvCesantiasRetiro.startsWith("\uFEFF")).toBe(true);
    expect(csvCesantiasRetiro).toContain("CESANTÍAS");

    expect(FREE_LEAD_MAGNET_OPTIONS).toHaveLength(32);

    expect(getLeadMagnetBySlug("slug-que-no-existe")).toBeUndefined();
  });

  it("asocia cada calculadora a un lead magnet válido y un producto existente de /recursos", () => {
    const ids = Object.keys(CALCULATOR_CTA_CONFIG) as CalculatorCtaId[];
    expect(ids).toEqual([
      "4x1000",
      "credito",
      "ahorro",
      "leasing-vivienda",
      "rentabilidad",
      "inversion",
      "comparador-tarjetas",
      "conversor-dolares",
      "prima-cesantias",
      "comprar-arrendar",
      "retencion-salario",
      "freelance-pila",
      "topes-renta",
      "liquidacion-laboral",
      "pension-comparador",
      "gastos-notariales",
      "presupuesto-50-30-20",
      "compra-vehiculo",
      "inversion-etfs",
      "compra-cartera",
      "cdt-escalera",
      "fpv-afc-etf",
      "costo-real-tarjeta",
      "abonos-extra-hipoteca",
      "ganancia-ocasional",
      "libertad-financiera",
      "inversion-inmueble",
      "regimen-simple",
      "fondo-educacion",
      "remesas-freelancers",
      "seguro-vida-ahorro",
      "credito-educativo",
      "costo-empleado-vs-servicios",
      "credito-usd-vs-cop",
      "impuesto-dividendos",
      "factoring-vs-rotativo",
      "incremento-arriendo-ipc",
      "leasing-renting-vehicular",
      "cesantias-retiro",
    ]);

    for (const id of ids) {
      const cfg = getCalculatorCtaConfig(id);
      expect(getLeadMagnetBySlug(cfg.leadMagnetSlug)).toBeDefined();
      expect(findRecursoById(cfg.proProductId)).toBeDefined();
      expect(cfg.proHref).toContain(cfg.proProductId);
    }
  });

  it("sirve el archivo descargable desde /api/files/[slug] y devuelve 404 para slugs desconocidos", async () => {
    const okResponse = await getFileRoute(new Request("https://monopolombiano.com/api/files/guia-presupuesto-50-30-20-colombia"), {
      params: Promise.resolve({ slug: "guia-presupuesto-50-30-20-colombia" }),
    });
    expect(okResponse.status).toBe(200);
    expect(okResponse.headers.get("content-type")).toContain("text/csv");
    expect(okResponse.headers.get("content-disposition")).toContain("attachment;");
    expect(okResponse.headers.get("content-disposition")).toContain(".csv");
    const body = await okResponse.text();
    expect(body).toContain("MONOPOLOMBIANO.COM");

    const cdtResponse = await getFileRoute(
      new Request("https://monopolombiano.com/api/files/comparativa-cdt-vs-cuenta-remunerada-colombia"),
      { params: Promise.resolve({ slug: "comparativa-cdt-vs-cuenta-remunerada-colombia" }) },
    );
    expect(cdtResponse.status).toBe(200);
    expect(cdtResponse.headers.get("content-disposition")).toContain(
      "comparador-cdt-vs-cuenta-remunerada-colombia.csv",
    );

    const notFoundResp = await getFileRoute(new Request("https://monopolombiano.com/api/files/no-existe"), {
      params: Promise.resolve({ slug: "no-existe" }),
    });
    expect(notFoundResp.status).toBe(404);
  });
});

describe("Datos estructurados JSON-LD (Schema.org)", () => {
  it("construye BreadcrumbList + Article válidos para artículos de blog", () => {
    const mockPost: Blog = {
      _id: "blog-1",
      _type: "blog",
      title: "Cómo evitar el",
      focusTitle: "4x1000",
      continueTitle: "en Colombia",
      slug: { current: "como-evitar-el-4x1000" },
      publishedAt: "2026-11-15T12:00:00Z",
      excerpt: "Guía práctica sobre cuentas exentas del GMF en Colombia.",
      body: [],
      categories: [{ _id: "cat-1", title: "Impuestos", slug: { current: "impuestos" } }],
    };

    expect(formatArticleTitle(mockPost)).toBe("Cómo evitar el 4x1000 en colombia");

    const jsonLd = buildArticleJsonLd({
      post: mockPost,
      sectionPath: "economia-hoy",
      sectionLabel: "Economía Hoy",
      imageUrl: "https://cdn.sanity.io/images/test/portada.jpg",
    });

    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@graph"]).toHaveLength(2);

    const breadcrumb = jsonLd["@graph"][0] as Record<string, unknown>;
    expect(breadcrumb["@type"]).toBe("BreadcrumbList");

    const article = jsonLd["@graph"][1] as Record<string, unknown>;
    expect(article["@type"]).toBe("Article");
    expect(article.inLanguage).toBe("es-CO");
    expect(article.articleSection).toBe("Impuestos");
    expect(article.mainEntityOfPage).toEqual({
      "@type": "WebPage",
      "@id": `${SITE_URL}/economia-hoy/como-evitar-el-4x1000`,
    });
  });

  it("construye BreadcrumbList + WebApplication + FAQPage filtrando entradas vacías", () => {
    const withFaq = buildCalculatorJsonLd({
      name: "Calculadora 4x1000 en Colombia",
      description: "Calcula el impuesto GMF en Colombia.",
      slug: "4x1000",
      faqs: [
        { title: "¿Qué es el 4x1000?", description: "Un impuesto financiero." },
        { title: "", description: "" },
      ],
    });

    expect(withFaq["@graph"]).toHaveLength(3);
    const webApp = withFaq["@graph"][1] as Record<string, unknown>;
    expect(webApp["@type"]).toBe("WebApplication");
    expect(webApp.applicationCategory).toBe("FinanceApplication");

    const faqPage = withFaq["@graph"][2] as {
      "@type": string;
      mainEntity: Array<{ name: string }>;
    };
    expect(faqPage["@type"]).toBe("FAQPage");
    expect(faqPage.mainEntity).toHaveLength(1);
    expect(faqPage.mainEntity[0].name).toBe("¿Qué es el 4x1000?");

    const withoutFaq = buildCalculatorJsonLd({
      name: "Calculadora de Crédito",
      description: "Simula cuotas.",
      slug: "calculadora-de-credito",
    });
    expect(withoutFaq["@graph"]).toHaveLength(2);
  });

  it("construye WebSite y CollectionPage con ItemList para Home y hubs de categorías", () => {
    const website = buildWebSiteJsonLd();
    expect(website["@context"]).toBe("https://schema.org");
    expect(website["@graph"]).toHaveLength(2);
    expect((website["@graph"][1] as Record<string, unknown>)["@type"]).toBe("WebSite");

    const collection = buildCollectionPageJsonLd({
      name: "Calculadoras Financieras",
      description: "Herramientas financieras para Colombia.",
      path: "/calculadoras",
      items: [
        { name: "Calculadora 4x1000", url: "/calculadoras/4x1000" },
        { name: "Conversor de dólares", url: "/calculadoras/conversor-dolares" },
      ],
    });
    expect(collection["@graph"]).toHaveLength(3);
    const itemList = collection["@graph"][2] as {
      "@type": string;
      itemListElement: Array<{ url: string }>;
    };
    expect(itemList["@type"]).toBe("ItemList");
    expect(itemList.itemListElement[0].url).toBe(`${SITE_URL}/calculadoras/4x1000`);

    const subcategoryJsonLd = buildCollectionPageJsonLd({
      name: "Impuestos",
      description: "Guías sobre impuestos en Colombia.",
      path: "/economia-hoy/impuestos",
      parent: { name: "Economía Hoy", path: "/economia-hoy" },
    });
    const subBreadcrumb = subcategoryJsonLd["@graph"][0] as {
      "@type": string;
      itemListElement: Array<{ position: number; name: string; item: string }>;
    };
    expect(subBreadcrumb.itemListElement).toHaveLength(3);
    expect(subBreadcrumb.itemListElement[1]).toEqual({
      "@type": "ListItem",
      position: 2,
      name: "Economía Hoy",
      item: `${SITE_URL}/economia-hoy`,
    });
    expect(subBreadcrumb.itemListElement[2].item).toBe(`${SITE_URL}/economia-hoy/impuestos`);
  });

  it("estandariza metadata de subcategorías con canonical sin www, locale es_CO y type website", () => {
    const meta = buildSubcategoryMetadata({
      title: "Educación Financiera",
      description: "Fundamentos de educación financiera.",
      keywords: ["educación financiera"],
      path: "/finanzas-personales/educacion-financiera",
    });

    expect(meta.title).toBe("Educación Financiera");
    expect(meta.alternates?.canonical).toBe(
      `${SITE_URL}/finanzas-personales/educacion-financiera`,
    );
    expect(meta.openGraph).toMatchObject({
      url: `${SITE_URL}/finanzas-personales/educacion-financiera`,
      siteName: "Monopolombiano",
      locale: "es_CO",
      type: "website",
    });
  });
});

describe("Copy dinámico de tasas (profitabilityCopy) y validación de URLs de afiliado", () => {
  it("calcula tasas y ejemplos mensuales dinámicos desde Sanity sin porcentajes hardcodeados", () => {
    expect(formatEaRangeLabel([0.093])).toBe("9.30% EA");
    expect(formatEaRangeLabel([0.075, 0.0925])).toBe("entre 7.50% y 9.25% EA");
    expect(formatEaRangeLabel([])).toBe("tasa variable vigente");

    expect(formatRentabilidadCardInterest([0.075, 0.0925])).toBe("7.50 a 9.25");
    expect(formatSelectedRateLabel([], 0)).toBe("Tasa variable vigente");
    expect(formatSelectedRateLabel([0.093], 0)).toBe("Tasa de 9.30 % EA");

    const nuCopy = buildBankPageCopy("nu", [0.093]);
    expect(nuCopy.cardDescription).toContain("9.30% EA");
    expect(nuCopy.cardDescription).not.toContain("8.25%");
    expect(nuCopy.faq[0].description).toContain("9.30% EA");
    expect(nuCopy.info[4].description).toContain("9.30%");

    const example = estimateMonthlyExample(1_000_000, [0.093]);
    expect(example).not.toBeNull();
    expect(example!.monthlyInterestCop).toBeGreaterThan(7000);
    expect(example!.monthlyInterestCop).toBeLessThan(8000);
  });

  it("valida URLs externas seguras para botones de afiliado o solicitud", () => {
    expect(isSafeExternalUrl("https://www.banco.com.co/tarjeta?ref=123")).toBe(true);
    expect(isSafeExternalUrl("http://ejemplo.com/oferta")).toBe(true);
    expect(isSafeExternalUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeExternalUrl("/ruta-relativa")).toBe(false);
    expect(isSafeExternalUrl("")).toBe(false);
    expect(isSafeExternalUrl(undefined)).toBe(false);
  });

  it("define FAQs válidas para las 7 calculadoras no bancarias y emite FAQPage JSON-LD", () => {
    const keys: NonBankCalculatorFaqKey[] = [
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
      "leasing-renting-vehicular-colombia",
      "cesantias-intereses-retiro-colombia",
    ];

    for (const key of keys) {
      const faqs = CALCULATOR_FAQS[key];
      expect(faqs.length).toBeGreaterThanOrEqual(3);
      const jsonLd = buildCalculatorJsonLd({
        name: key,
        description: `Descripción ${key}`,
        slug: key,
        faqs,
      });
      expect(jsonLd["@graph"]).toHaveLength(3);
      expect((jsonLd["@graph"][2] as Record<string, unknown>)["@type"]).toBe("FAQPage");
    }
  });

  it("emite FinancialProduct JSON-LD para cuentas de ahorro bancarias, comparador de rentabilidad y tarjetas", () => {
    const nuNode = buildBankFinancialProductNode({
      name: "Cuenta Nu Colombia",
      providerName: "Nu Colombia",
      slug: "nu",
      description: "Cuenta de ahorros digital en Colombia.",
      rates: [0.093],
    });
    expect(nuNode["@type"]).toBe("FinancialProduct");
    expect(nuNode.category).toBe("SavingsAccount");
    expect(nuNode.interestRate).toEqual({
      "@type": "QuantitativeValue",
      value: 9.3,
      unitText: "% EA",
    });

    const luloNode = buildBankFinancialProductNode({
      name: "Cuenta Lulo Bank",
      providerName: "Lulo Bank",
      slug: "lulo",
      description: "Cuenta con bolsillos en Colombia.",
      rates: [0.075, 0.0925],
    });
    expect(luloNode.interestRate).toEqual({
      "@type": "QuantitativeValue",
      minValue: 7.5,
      maxValue: 9.25,
      unitText: "% EA",
    });

    const withExtra = buildCalculatorJsonLd({
      name: "Calculadora Nu",
      description: "Simula Nu.",
      slug: "nu",
      extraNodes: [nuNode],
    });
    expect(withExtra["@graph"]).toHaveLength(3);
    expect((withExtra["@graph"][2] as Record<string, unknown>)["@type"]).toBe(
      "FinancialProduct",
    );

    const compList = buildRentabilidadComparisonJsonLd({
      nu: [0.093],
      lulo: [0.075, 0.0925],
      pibank: [0.11],
    }) as {
      "@type": string;
      itemListElement: Array<{ item: Record<string, unknown> }>;
    };
    expect(compList["@type"]).toBe("ItemList");
    expect(compList.itemListElement).toHaveLength(7);
    expect(compList.itemListElement[0].item["@type"]).toBe("FinancialProduct");

    const mockCards: Card[] = [
      {
        _id: "card-1",
        _type: "cards",
        name: "Tarjeta Nu",
        cuotaManejo: 0,
        tasaInteresEfectivaAnual: 25.4,
        bank: {
          _id: "b-1",
          _type: "banks",
          title: "Nu Colombia",
          slug: { _type: "slug", current: "nu" },
        },
      },
    ];
    const cardsList = buildCardComparisonJsonLd(mockCards) as {
      "@type": string;
      itemListElement: Array<{ item: Record<string, unknown> }>;
    };
    expect(cardsList["@type"]).toBe("ItemList");
    expect(cardsList.itemListElement).toHaveLength(1);
    expect(cardsList.itemListElement[0].item).toMatchObject({
      "@type": "FinancialProduct",
      category: "CreditCard",
      name: "Tarjeta Nu",
      annualPercentageRate: 25.4,
      feesAndCommissionsSpecification: "Cuota de manejo $0 COP",
    });
  });

  it("construye metadata y JSON-LD estándar para páginas institucionales y legales", () => {
    const meta = buildInstitutionalPageMetadata({
      title: "Sobre Nosotros",
      description: "Equipo de Monopolombiano.",
      keywords: ["equipo"],
      path: "/sobre-nosotros",
    });
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/sobre-nosotros`);
    expect(meta.openGraph).toMatchObject({
      locale: "es_CO",
      siteName: "Monopolombiano",
      url: `${SITE_URL}/sobre-nosotros`,
    });

    const jsonLd = buildInstitutionalPageJsonLd({
      name: "Sobre Nosotros — Monopolombiano",
      description: "Equipo de Monopolombiano.",
      path: "/sobre-nosotros",
      pageType: "AboutPage",
    });
    expect(jsonLd["@graph"]).toHaveLength(2);
    expect((jsonLd["@graph"][0] as Record<string, unknown>)["@type"]).toBe(
      "BreadcrumbList",
    );
    expect((jsonLd["@graph"][1] as Record<string, unknown>)["@type"]).toBe(
      "AboutPage",
    );
  });
});
