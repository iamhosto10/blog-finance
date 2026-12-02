import { describe, expect, it } from "vitest";
import {
  calculateNetYieldImpact,
  shouldShowNetYieldMiniSimulator,
} from "../lib/netYieldImpact";
import type { Blog } from "../lib/interface";

function makeArticle(
  overrides: Partial<
    Pick<Blog, "title" | "focusTitle" | "continueTitle" | "slug" | "categories">
  >,
): Pick<Blog, "title" | "focusTitle" | "continueTitle" | "slug" | "categories"> {
  return {
    title: "Guía financiera",
    slug: { current: "guia-financiera" },
    ...overrides,
  };
}

describe("Mini-simulador de impacto neto (retención + 4x1000)", () => {
  it("retorna null si el capital, plazo o tasa son inválidos", () => {
    expect(
      calculateNetYieldImpact({
        capitalCop: 0,
        eaPercent: 10,
        months: 12,
        productType: "cuenta",
      }),
    ).toBeNull();

    expect(
      calculateNetYieldImpact({
        capitalCop: 10_000_000,
        eaPercent: 10,
        months: 0,
        productType: "cdt",
      }),
    ).toBeNull();

    expect(
      calculateNetYieldImpact({
        capitalCop: 10_000_000,
        eaPercent: -1,
        months: 12,
        productType: "cdt",
      }),
    ).toBeNull();
  });

  it("exime de retención del 7% a cuentas con ganancia diaria por debajo del umbral UVT", () => {
    // Con $2,000,000 al 10% EA la ganancia diaria es ~$530 COP (< $2,739 COP umbral diario)
    const result = calculateNetYieldImpact({
      capitalCop: 2_000_000,
      eaPercent: 10,
      months: 12,
      productType: "cuenta",
      applyGmf4x1000: false,
    });

    expect(result).not.toBeNull();
    expect(result?.retentionCop).toBe(0);
    expect(result?.isDailyRetentionExempt).toBe(true);
    expect(result?.netGainCop).toBe(result?.grossInterestCop);
    expect(result?.effectiveNetEaPercent).toBeCloseTo(10, 1);
  });

  it("aplica retención del 7% sobre umbral diario en cuenta y 4% exacto en CDT", () => {
    const account = calculateNetYieldImpact({
      capitalCop: 20_000_000,
      eaPercent: 10.5,
      months: 12,
      productType: "cuenta",
      applyGmf4x1000: false,
    });
    const cdt = calculateNetYieldImpact({
      capitalCop: 20_000_000,
      eaPercent: 10.5,
      months: 12,
      productType: "cdt",
      applyGmf4x1000: false,
    });

    expect(account).not.toBeNull();
    expect(cdt).not.toBeNull();
    expect(account?.retentionCop).toBeGreaterThan(0);
    expect(account?.isDailyRetentionExempt).toBe(false);
    expect(cdt?.grossInterestCop).toBe(2_100_000);
    expect(cdt?.retentionCop).toBe(84_000);
    expect(cdt?.netGainCop).toBe(2_016_000);
    // Por menor retención (4% vs 7%), a igual tasa EA el CDT deja mayor ganancia neta
    expect(cdt!.netGainCop).toBeGreaterThan(account!.netGainCop);
  });

  it("refleja el impacto negativo del 4x1000 en plazos cortos y calcula tasa neta efectiva", () => {
    const withoutGmf = calculateNetYieldImpact({
      capitalCop: 10_000_000,
      eaPercent: 10,
      months: 3,
      productType: "cdt",
      applyGmf4x1000: false,
    });
    const withGmf = calculateNetYieldImpact({
      capitalCop: 10_000_000,
      eaPercent: 10,
      months: 3,
      productType: "cdt",
      applyGmf4x1000: true,
    });

    expect(withoutGmf).not.toBeNull();
    expect(withGmf).not.toBeNull();
    expect(withGmf!.gmf4x1000Cop).toBeGreaterThan(40_000);
    expect(withGmf!.netGainCop).toBeLessThan(withoutGmf!.netGainCop);
    expect(withGmf!.dragEaPercent).toBeGreaterThan(1.5);
    expect(withGmf!.effectiveNetEaPercent).toBeLessThan(10);
  });

  it("solo muestra el mini-simulador en artículos de rentabilidad, inversión o impuestos", () => {
    const ratesPost = makeArticle({
      title: "Mejores cuentas de ahorro",
      focusTitle: "tasas 2026",
      categories: [{ _id: "1", title: "Bancos en Colombia", slug: { current: "bancos-en-colombia" } }],
    });
    const investmentPost = makeArticle({
      title: "Cómo invertir en",
      focusTitle: "CDT en Colombia",
      categories: [{ _id: "2", title: "Inversión", slug: { current: "inversion" } }],
    });
    const taxPost = makeArticle({
      title: "Cómo evitar el",
      focusTitle: "4x1000",
      categories: [{ _id: "3", title: "Impuestos", slug: { current: "impuestos" } }],
    });
    const housingPost = makeArticle({
      title: "Crédito hipotecario vs",
      focusTitle: "leasing vivienda VIS",
      categories: [{ _id: "4", title: "Comprar vivienda", slug: { current: "comprar-vivienda" } }],
    });
    const cardsPost = makeArticle({
      title: "Tarjetas sin cuota de manejo",
      categories: [{ _id: "5", title: "Deudas y créditos", slug: { current: "deudas-y-creditos" } }],
    });

    expect(shouldShowNetYieldMiniSimulator(ratesPost, "economia-hoy")).toBe(true);
    expect(shouldShowNetYieldMiniSimulator(investmentPost, "finanzas-personales")).toBe(true);
    expect(shouldShowNetYieldMiniSimulator(taxPost, "economia-hoy")).toBe(true);
    expect(shouldShowNetYieldMiniSimulator(housingPost, "finanzas-personales")).toBe(false);
    expect(shouldShowNetYieldMiniSimulator(cardsPost, "finanzas-personales")).toBe(false);
  });
});
