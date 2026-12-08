"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Plane,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { Card } from "@/lib/interface";
import {
  CARD_MONTHLY_SPEND_PRESETS,
  CARD_USAGE_PROFILES,
  type CardUsageProfileId,
  pickProfileComparisonPair,
  rankCardsForUsageProfile,
} from "@/lib/cardComparatorHighlights";
import { isSafeExternalUrl } from "@/lib/affiliates";
import { trackEvent } from "@/lib/gtag";
import { formatCOP } from "@/lib/utils";

interface CardUsageProfilesProps {
  cards: Card[];
  selectedCardIds: string[];
  onComparePair: (pair: Card[]) => void;
  onSelectSingleCard: (card: Card) => void;
}

function getProfileIcon(profileId: CardUsageProfileId) {
  switch (profileId) {
    case "zero_fee":
      return <ShieldCheck className="size-4" />;
    case "cashback_daily":
      return <Wallet className="size-4" />;
    case "travel_miles":
      return <Plane className="size-4" />;
  }
}

export default function CardUsageProfiles({
  cards,
  selectedCardIds,
  onComparePair,
  onSelectSingleCard,
}: CardUsageProfilesProps) {
  const [activeProfile, setActiveProfile] =
    useState<CardUsageProfileId>("zero_fee");
  const [monthlySpendCop, setMonthlySpendCop] = useState<number>(1_500_000);

  const profileMeta = useMemo(
    () =>
      CARD_USAGE_PROFILES.find((item) => item.id === activeProfile) ??
      CARD_USAGE_PROFILES[0],
    [activeProfile],
  );

  const rankedCards = useMemo(
    () => rankCardsForUsageProfile(cards, activeProfile, monthlySpendCop, 3),
    [cards, activeProfile, monthlySpendCop],
  );

  if (cards.length === 0) return null;

  function handleSelectProfile(profileId: CardUsageProfileId) {
    setActiveProfile(profileId);
    trackEvent("card_profile_select", {
      profile_id: profileId,
      monthly_spend_cop: monthlySpendCop,
    });
  }

  function handleCompareProfilePair() {
    const pair = pickProfileComparisonPair(
      cards,
      activeProfile,
      monthlySpendCop,
    );
    if (pair.length === 0) return;

    trackEvent("card_profile_compare", {
      profile_id: activeProfile,
      monthly_spend_cop: monthlySpendCop,
      cards: pair.map((c) => c.name).join(" vs "),
    });
    onComparePair(pair);
  }

  return (
    <section
      id="perfiles-uso-tarjetas"
      aria-labelledby="perfiles-tarjetas-titulo"
      className="rounded-3xl border-2 border-primary/40 bg-primary-foreground p-5 md:p-8 flex flex-col gap-5 shadow-sm"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <Compass className="size-3.5" />
            Selector por perfil de gasto en Colombia
          </span>
          <h2
            id="perfiles-tarjetas-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            ¿Para qué vas a usar tu tarjeta? Elige tu perfil en 1 clic
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/85">
            Calculamos el balance neto anual estimado (beneficios menos cuota de
            manejo) según tu gasto mensual.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCompareProfilePair}
          className="self-start md:self-auto rounded-xl bg-secondary px-4 py-2.5 text-xs md:text-sm font-agrandir font-bold text-background hover:bg-secondary/90 transition-colors cursor-pointer shrink-0"
        >
          Comparar Top 2 de este perfil
        </button>
      </div>

      {/* Selector de 3 perfiles */}
      <div
        role="tablist"
        aria-label="Perfiles de uso para tarjetas de crédito"
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        {CARD_USAGE_PROFILES.map((profile) => {
          const isSelected = profile.id === activeProfile;
          return (
            <button
              key={profile.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectProfile(profile.id)}
              className={`rounded-2xl p-4 text-left border-2 transition-all cursor-pointer flex flex-col gap-1.5 ${
                isSelected
                  ? "border-secondary bg-background shadow-md"
                  : "border-secondary/15 bg-background/70 hover:border-secondary/45"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-agrandir font-bold text-sm text-secondary">
                  {getProfileIcon(profile.id)}
                  {profile.label}
                </span>
                <span className="rounded-full bg-primary/25 px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-secondary">
                  {profile.badge}
                </span>
              </div>
              <p className="font-canva-sans text-xs text-tertiary/80 leading-snug">
                {profile.headline}
              </p>
            </button>
          );
        })}
      </div>

      {/* Gasto mensual estimado */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-background/85 border border-secondary/15 px-4 py-3">
        <div className="space-y-0.5">
          <p className="font-canva-sans text-xs md:text-sm text-tertiary">
            <strong className="text-secondary font-agrandir">
              {profileMeta.label}:
            </strong>{" "}
            {profileMeta.description}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span className="text-xs font-agrandir font-bold uppercase text-tertiary/75">
            Gasto mensual:
          </span>
          {CARD_MONTHLY_SPEND_PRESETS.map((amount) => {
            const active = monthlySpendCop === amount;
            return (
              <button
                key={amount}
                type="button"
                onClick={() => {
                  setMonthlySpendCop(amount);
                  trackEvent("card_profile_select", {
                    profile_id: activeProfile,
                    monthly_spend_cop: amount,
                  });
                }}
                className={`rounded-full px-3 py-1 text-xs font-agrandir font-bold cursor-pointer transition-colors ${
                  active
                    ? "bg-primary text-secondary"
                    : "bg-tertiary-foreground text-tertiary hover:bg-primary/25"
                }`}
              >
                {formatCOP(amount)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Top 3 tarjetas recomendadas para el perfil */}
      <div
        data-testid="card-profile-results"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {rankedCards.map((item, idx) => {
          const { card } = item;
          const isCompared = selectedCardIds.includes(card._id);
          const safeApplyUrl = isSafeExternalUrl(card.applyUrl)
            ? card.applyUrl
            : null;
          const netPositive = item.estimatedNetAnnualValueCop >= 0;

          return (
            <article
              key={card._id}
              className="rounded-2xl bg-background border border-secondary/20 p-4 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-secondary/10 px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-secondary">
                    #{idx + 1} en {profileMeta.label}
                  </span>
                  {typeof card.score === "number" && (
                    <span className="text-xs font-agrandir font-bold text-green-800">
                      {card.score}% score
                    </span>
                  )}
                </div>

                <div>
                  <p className="text-[11px] font-agrandir font-bold uppercase text-tertiary/65">
                    {card.bank?.title || "Banco"} ·{" "}
                    {card.franchise?.name || "Tarjeta"}
                  </p>
                  <h3 className="font-agrandir font-bold text-base text-tertiary leading-snug">
                    {card.name}
                  </h3>
                </div>

                <p className="text-xs font-canva-sans text-secondary font-semibold">
                  {item.matchReason}
                </p>

                <div className="rounded-xl bg-tertiary-foreground/75 p-3 text-xs font-canva-sans space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-tertiary/75">Beneficio anual est.</span>
                    <strong className="text-tertiary">
                      +{formatCOP(item.estimatedAnnualBenefitCop)}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-tertiary/75">Cuota manejo anual</span>
                    <strong className="text-tertiary">
                      {item.annualFeeCop === 0
                        ? "$0"
                        : `-${formatCOP(item.annualFeeCop)}`}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between border-t border-secondary/15 pt-1">
                    <span className="font-bold text-tertiary">
                      Balance neto anual
                    </span>
                    <strong
                      data-testid="card-profile-net-value"
                      className={netPositive ? "text-secondary" : "text-red-700"}
                    >
                      {netPositive ? "+" : ""}
                      {formatCOP(item.estimatedNetAnnualValueCop)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectSingleCard(card)}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-agrandir font-bold transition-colors cursor-pointer ${
                    isCompared
                      ? "bg-primary text-secondary"
                      : "bg-secondary text-background hover:bg-secondary/90"
                  }`}
                >
                  {isCompared ? "En comparativa" : "+ Comparar"}
                </button>
                {safeApplyUrl ? (
                  <a
                    href={safeApplyUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored nofollow"
                    onClick={() =>
                      trackEvent("affiliate_click", {
                        item_type: "credit_card",
                        item_name: card.name,
                        bank_name: card.bank?.title || "",
                        placement: `card_profile_${activeProfile}`,
                        destination_url: safeApplyUrl,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-secondary px-3 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/10"
                  >
                    Solicitar
                    <ExternalLink className="size-3" />
                  </a>
                ) : (
                  <Link
                    href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
                    onClick={() =>
                      trackEvent("product_cta_click", {
                        product_id: "diagnostico-financiero-1a1",
                        source: `card_profile_${activeProfile}`,
                        card_name: card.name,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-secondary px-3 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/10"
                  >
                    Evaluar
                    <ArrowRight className="size-3" />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Puente hacia el lead magnet gratuito de tarjetas y deudas */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs font-canva-sans text-tertiary/85">
        <span>
          ¿Quieres ordenar varias tarjetas o reducir la cuota de manejo?
        </span>
        <a
          href="#plan-tarjetas-y-deudas"
          className="inline-flex items-center gap-1 font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80"
        >
          Descargar plan gratuito de tarjetas y salida de deudas
          <ArrowRight className="size-3.5" />
        </a>
      </div>
    </section>
  );
}
