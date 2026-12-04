"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Fuel,
  Plane,
  ShieldCheck,
} from "lucide-react";
import SanityImage from "@/components/CommonComponents/SanityImage";
import { Card } from "@/lib/interface";
import { trackEvent } from "@/lib/gtag";
import { isSafeExternalUrl } from "@/lib/affiliates";
import { formatCOP } from "@/lib/utils";
import {
  CARD_USAGE_PROFILES,
  type CardUsageProfileId,
  filterCardsByUsageProfile,
  isNoFeeCard,
} from "@/lib/cardComparatorHighlights";

interface CardUsageProfilesProps {
  cards: Card[];
  selectedCards: Card[];
  onApplyProfilePair: (pair: Card[], profileId: CardUsageProfileId) => void;
  onCompareSingleCard: (card: Card, profileId: CardUsageProfileId) => void;
}

const PROFILE_ICONS: Record<CardUsageProfileId, React.ReactNode> = {
  sin_cuota: <ShieldCheck className="size-4" />,
  cashback_diario: <Fuel className="size-4" />,
  viajes_millas: <Plane className="size-4" />,
};

export default function CardUsageProfiles({
  cards,
  selectedCards,
  onApplyProfilePair,
  onCompareSingleCard,
}: CardUsageProfilesProps) {
  const [activeProfile, setActiveProfile] =
    useState<CardUsageProfileId>("sin_cuota");

  const activeMeta = useMemo(
    () =>
      CARD_USAGE_PROFILES.find((item) => item.id === activeProfile) ??
      CARD_USAGE_PROFILES[0],
    [activeProfile],
  );

  const recommendedCards = useMemo(
    () => filterCardsByUsageProfile(cards, activeProfile, 3),
    [cards, activeProfile],
  );

  if (cards.length === 0) return null;

  return (
    <section
      id="perfiles-uso-tarjetas"
      aria-labelledby="perfiles-uso-titulo"
      className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-8 shadow-sm flex flex-col gap-5"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <Compass className="size-4" />
            Selector rápido por perfil de gasto
          </span>
          <h2
            id="perfiles-uso-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-tertiary mt-0.5"
          >
            Elige tu perfil de uso en Colombia y compara las 2 mejores
          </h2>
        </div>

        <button
          type="button"
          onClick={() =>
            onApplyProfilePair(recommendedCards.slice(0, 2), activeProfile)
          }
          className="self-start md:self-auto rounded-xl bg-secondary px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors cursor-pointer"
        >
          Comparar Top 2 de este perfil
        </button>
      </div>

      {/* 3 perfiles */}
      <div
        role="tablist"
        aria-label="Perfiles de uso de tarjeta de crédito en Colombia"
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        {CARD_USAGE_PROFILES.map((profile) => {
          const isActive = activeProfile === profile.id;
          return (
            <button
              key={profile.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveProfile(profile.id);
                trackEvent("card_profile_select", {
                  profile_id: profile.id,
                });
              }}
              className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                isActive
                  ? "border-secondary bg-primary/20 shadow-sm"
                  : "border-border bg-primary-foreground/35 hover:border-secondary/45"
              }`}
            >
              <div className="flex items-center gap-2 font-agrandir font-bold text-sm md:text-base text-secondary">
                {PROFILE_ICONS[profile.id]}
                <span>{profile.title}</span>
              </div>
              <p className="font-canva-sans text-xs text-tertiary/80 mt-1">
                {profile.shortLabel}
              </p>
            </button>
          );
        })}
      </div>

      {/* Panel de recomendación del perfil activo */}
      <div
        data-testid="card-profile-panel"
        className="rounded-2xl bg-primary-foreground/50 border border-secondary/15 p-4 md:p-5 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div className="space-y-1">
            <p className="font-canva-sans text-xs md:text-sm text-tertiary">
              {activeMeta.description}
            </p>
            <p className="font-canva-sans text-xs font-semibold text-secondary">
              Consejo Colombia: {activeMeta.tipColombia}
            </p>
          </div>
          <Link
            href="#comparador-plan-gratuito"
            onClick={() =>
              trackEvent("card_profile_cta_click", {
                profile_id: activeProfile,
                target: "lead_magnet",
              })
            }
            className="inline-flex items-center gap-1 text-xs font-agrandir font-bold text-secondary underline decoration-primary decoration-2 underline-offset-4 shrink-0"
          >
            Descargar plan de tarjetas gratis
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {recommendedCards.map((card, idx) => {
            const isSelected = selectedCards.some((c) => c._id === card._id);
            const safeApplyUrl = isSafeExternalUrl(card.applyUrl)
              ? card.applyUrl
              : null;

            return (
              <article
                key={card._id}
                className="rounded-xl bg-white border border-border p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-agrandir font-bold uppercase text-secondary">
                      #{idx + 1} · {card.bank?.title || "Banco"}
                    </span>
                    {typeof card.score === "number" && (
                      <span className="rounded-full bg-green-100 text-green-800 px-2 py-0.5 text-[11px] font-agrandir font-bold">
                        {card.score}%
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    {card.image && (
                      <SanityImage
                        image={card.image}
                        alt={card.name}
                        width={64}
                        height={40}
                        sizes="64px"
                        className="w-16 h-10 rounded object-contain shrink-0"
                      />
                    )}
                    <div>
                      <h3 className="font-agrandir font-bold text-sm text-tertiary leading-tight">
                        {card.name}
                      </h3>
                      <p className="font-canva-sans text-[11px] text-tertiary/75 mt-0.5">
                        {isNoFeeCard(card)
                          ? "$0 cuota de manejo"
                          : typeof card.cuotaManejo === "number"
                            ? `Cuota: ${formatCOP(card.cuotaManejo)}/mes`
                            : "Cuota: consultar"}{" "}
                        ·{" "}
                        {card.programaRecompensas
                          ? card.programaRecompensas.toUpperCase()
                          : "SIN PROGRAMA"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onCompareSingleCard(card, activeProfile)}
                    className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-agrandir font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-primary text-tertiary"
                        : "bg-secondary text-white hover:bg-secondary/90"
                    }`}
                  >
                    {isSelected ? "En comparativa" : "+ Comparar"}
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
                          placement: `comparador_perfil_${activeProfile}`,
                          destination_url: safeApplyUrl,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-secondary px-2.5 py-1.5 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/10"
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
                          source: `comparador_perfil_${activeProfile}`,
                          card_name: card.name,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-secondary px-2.5 py-1.5 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/10"
                    >
                      Asesoría
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
