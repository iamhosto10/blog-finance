import { describe, expect, it } from "vitest";
import {
  filterHighlightedCards,
  isNoFeeCard,
  pickDefaultComparisonPair,
  pickProfileComparisonPair,
  rankCardsForUsageProfile,
  simulateCardInstallmentCost,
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

  it("ranquea tarjetas por perfil de uso colombiano (sin cuota, cashback y viajes)", () => {
    const cardsWithTravel: Card[] = [
      ...MOCK_CARDS,
      {
        _id: "card-travel",
        _type: "cards",
        name: "Viajera Millas Infinite",
        cuotaManejo: 25000,
        score: 91,
        tasaInteresEfectivaAnual: 27.5,
        programaRecompensas: "millas",
        comprasInternacionales: true,
      },
    ];

    const zeroFeeRanked = rankCardsForUsageProfile(
      cardsWithTravel,
      "zero_fee",
      1_500_000,
      2,
    );
    expect(zeroFeeRanked.map((r) => r.card._id)).toEqual([
      "card-nu",
      "card-rappi",
    ]);

    const cashbackRanked = rankCardsForUsageProfile(
      cardsWithTravel,
      "cashback_daily",
      2_000_000,
      2,
    );
    expect(cashbackRanked[0].card._id).toBe("card-rappi");
    expect(cashbackRanked[0].estimatedNetAnnualValueCop).toBeGreaterThan(0);

    const travelPair = pickProfileComparisonPair(
      cardsWithTravel,
      "travel_miles",
      3_000_000,
    );
    expect(travelPair[0]._id).toBe("card-travel");
  });

  it("calcula el costo real de diferir compras a cuotas vs 1 cuota con cuota de manejo", () => {
    expect(
      simulateCardInstallmentCost({
        purchaseAmountCop: 0,
        installments: 12,
        cardEaPercent: 28.5,
      }),
    ).toBeNull();

    const oneShot = simulateCardInstallmentCost({
      purchaseAmountCop: 1_500_000,
      installments: 1,
      cardEaPercent: 28.5,
      monthlyFeeCop: 25_000,
    });
    expect(oneShot).not.toBeNull();
    expect(oneShot!.selected.totalInterestCop).toBe(0);
    expect(oneShot!.selected.extraCostVsOneShotCop).toBe(0);

    const deferred12 = simulateCardInstallmentCost({
      purchaseAmountCop: 1_500_000,
      installments: 12,
      cardEaPercent: 28.5,
      monthlyFeeCop: 25_000,
    });
    expect(deferred12).not.toBeNull();
    expect(deferred12!.nearOrAboveUsury).toBe(true);
    expect(deferred12!.selected.totalInterestCop).toBeGreaterThan(180_000);
    expect(deferred12!.selected.totalFeeCop).toBe(300_000);
    expect(deferred12!.selected.extraCostVsOneShotCop).toBeGreaterThan(450_000);
    expect(deferred12!.matrix).toHaveLength(4);
  });
});
