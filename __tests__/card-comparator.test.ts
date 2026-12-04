import { describe, expect, it } from "vitest";
import {
  CARD_USAGE_PROFILES,
  filterCardsByUsageProfile,
  filterHighlightedCards,
  isNoFeeCard,
  pickDefaultComparisonPair,
} from "@/lib/cardComparatorHighlights";
import type { Card } from "@/lib/interface";

const MOCK_CARDS: Card[] = [
  {
    _id: "card-nu",
    _type: "cards",
    name: "Tarjeta Nu",
    cuotaManejo: 0,
    score: 95,
    tasaInteresEfectivaAnual: 28.5,
    programaRecompensas: "platino",
  },
  {
    _id: "card-rappi",
    _type: "cards",
    name: "RappiCard",
    cuotaManejo: 0,
    score: 92,
    tasaInteresEfectivaAnual: 29.1,
    programaRecompensas: "cashback",
  },
  {
    _id: "card-lulo-old",
    _type: "cards",
    name: "Banco Tradicional Oro",
    cuotaManejo: 32000,
    score: 88,
    tasaInteresEfectivaAnual: 27.9,
    programaRecompensas: "millas",
  },
  {
    _id: "card-cashback-fee",
    _type: "cards",
    name: "Cashback Con Cuota",
    cuotaManejo: 18000,
    score: 90,
    tasaInteresEfectivaAnual: 28.0,
    programaRecompensas: "cashback",
  },
];

describe("Destacados y comparativa por defecto de tarjetas", () => {
  it("identifica correctamente tarjetas con cuota de manejo $0", () => {
    expect(isNoFeeCard(MOCK_CARDS[0])).toBe(true);
    expect(isNoFeeCard(MOCK_CARDS[2])).toBe(false);
    expect(
      isNoFeeCard({ _id: "x", _type: "cards", name: "Sin dato" }),
    ).toBe(false);
  });

  it("filtra tarjetas sin cuota de manejo ordenadas por puntaje", () => {
    const noFee = filterHighlightedCards(MOCK_CARDS, "no_fee");
    expect(noFee.map((c) => c._id)).toEqual(["card-nu", "card-rappi"]);
  });

  it("filtra cashback o millas priorizando $0 cuota de manejo", () => {
    const cashback = filterHighlightedCards(MOCK_CARDS, "cashback");
    expect(cashback.map((c) => c._id)).toEqual([
      "card-rappi",
      "card-cashback-fee",
      "card-lulo-old",
    ]);
  });

  it("ordena por mejor puntaje en top_score sin duplicados", () => {
    const duplicated = [...MOCK_CARDS, MOCK_CARDS[0]];
    const top = filterHighlightedCards(duplicated, "top_score");
    expect(top.map((c) => c._id)).toEqual([
      "card-nu",
      "card-rappi",
      "card-cashback-fee",
      "card-lulo-old",
    ]);
  });

  it("elige el par por defecto priorizando tarjetas $0 cuota de manejo", () => {
    const pair = pickDefaultComparisonPair(MOCK_CARDS);
    expect(pair.map((c) => c._id)).toEqual(["card-nu", "card-rappi"]);
  });

  it("completa el par por defecto cuando hay menos de 2 tarjetas sin cuota", () => {
    const pair = pickDefaultComparisonPair([MOCK_CARDS[2], MOCK_CARDS[0]]);
    expect(pair.map((c) => c._id)).toEqual(["card-nu", "card-lulo-old"]);
    expect(pickDefaultComparisonPair([])).toEqual([]);
  });
});

describe("Selector por 3 perfiles de uso en Colombia", () => {
  it("define los 3 perfiles esperados (sin cuota, cashback diario, viajes/millas)", () => {
    expect(CARD_USAGE_PROFILES.map((p) => p.id)).toEqual([
      "sin_cuota",
      "cashback_diario",
      "viajes_millas",
    ]);
  });

  it("prioriza tarjetas sin cuota en el perfil sin_cuota", () => {
    const picked = filterCardsByUsageProfile(MOCK_CARDS, "sin_cuota", 2);
    expect(picked.map((c) => c._id)).toEqual(["card-nu", "card-rappi"]);
  });

  it("prioriza tarjetas con cashback/supermercado/gasolina en cashback_diario", () => {
    const picked = filterCardsByUsageProfile(MOCK_CARDS, "cashback_diario", 2);
    expect(picked[0]._id).toBe("card-rappi");
    expect(picked[1]._id).toBe("card-cashback-fee");
  });

  it("prioriza tarjetas de viajes/millas en viajes_millas", () => {
    const picked = filterCardsByUsageProfile(MOCK_CARDS, "viajes_millas", 2);
    expect(picked[0]._id).toBe("card-lulo-old");
  });
});
