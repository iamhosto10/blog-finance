"use client";

import SanityImage from "@/components/CommonComponents/SanityImage";
import React, { useMemo, useRef, useState } from "react";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { CheckCircle, ChevronDown, ExternalLink, PlusIcon, Sparkles, X } from "lucide-react";
import { Bank, Card, Franchise } from "@/lib/interface";
import Link from "next/link";
import Tag from "@/components/CommonComponents/Tag";
import { formatCOP } from "@/lib/utils";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import B2bSponsorNotice from "@/components/CommonComponents/B2bSponsorNotice";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import CardUsageProfiles from "@/components/CommonComponents/CardUsageProfiles";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { trackEvent } from "@/lib/gtag";
import { AFFILIATE_DISCLOSURE_TEXT, isSafeExternalUrl } from "@/lib/affiliates";
import { CALCULATOR_FAQS } from "@/lib/calculatorFaqs";
import {
  type CardHighlightFilter,
  type CardUsageProfileId,
  filterHighlightedCards,
  isNoFeeCard,
  pickDefaultComparisonPair,
} from "@/lib/cardComparatorHighlights";

const firstBank: Bank = {
  _id: "",
  _type: "banks",
  slug: { _type: "slug", current: "" },
  title: "Seleccione Banco",
};
const fistFranchiese: Franchise = {
  _id: "",
  _type: "franchises",
  name: "Seleccione Franquicia",
  slug: {
    _type: "slug",
    current: "",
  },
};

interface ComparadorProps {
  banks: Bank[];
  franchieses: Franchise[];
  cards: Card[];
}

const HIGHLIGHT_TABS: { id: CardHighlightFilter; label: string }[] = [
  { id: "all", label: "Destacadas" },
  { id: "no_fee", label: "$0 Cuota de manejo" },
  { id: "cashback", label: "Cashback / Millas" },
  { id: "top_score", label: "Mejor puntaje" },
];

const ClientPage = ({ banks, franchieses, cards }: ComparadorProps) => {
  const [selectedBank, setSelectedBank] = useState<Bank>(firstBank);
  const [selectedFranchiese, setSelectedFranchiese] =
    useState<Franchise>(fistFranchiese);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [selectedCards, setSelectedCards] = useState<Card[]>(() =>
    pickDefaultComparisonPair(cards),
  );
  const [highlightFilter, setHighlightFilter] =
    useState<CardHighlightFilter>("all");
  const comparisonSectionRef = useRef<HTMLDivElement | null>(null);

  const highlightedCards = useMemo(
    () => filterHighlightedCards(cards, highlightFilter, 6),
    [cards, highlightFilter],
  );

  const AddCards = () => {
    if (selectedCard === undefined || selectedCard === null) return null;
    if (selectedCards.some((c) => c._id === selectedCard._id)) return null;
    const newCards: Card[] = [...selectedCards, selectedCard];
    setSelectedCards(newCards);
  };

  const handleQuickCompareCard = (card: Card) => {
    if (selectedCards.some((c) => c._id === card._id)) {
      comparisonSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }

    const next =
      selectedCards.length < 2
        ? [...selectedCards, card]
        : [selectedCards[0], card];
    setSelectedCards(next);
    trackEvent("card_highlight_compare", {
      card_name: card.name,
      bank_name: card.bank?.title || "",
      filter: highlightFilter,
      no_fee: isNoFeeCard(card),
    });
    comparisonSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleCompareTopNoFee = () => {
    const pair = pickDefaultComparisonPair(cards);
    if (pair.length === 0) return;
    setSelectedCards(pair);
    trackEvent("card_highlight_compare", {
      preset: "top_no_fee_pair",
      cards: pair.map((c) => c.name).join(" vs "),
    });
    comparisonSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleApplyProfilePair = (
    pair: Card[],
    profileId: CardUsageProfileId,
  ) => {
    if (pair.length === 0) return;
    setSelectedCards(pair);
    trackEvent("card_profile_compare", {
      profile_id: profileId,
      cards: pair.map((c) => c.name).join(" vs "),
    });
    comparisonSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleCompareProfileCard = (
    card: Card,
    profileId: CardUsageProfileId,
  ) => {
    if (!selectedCards.some((c) => c._id === card._id)) {
      const next =
        selectedCards.length < 2
          ? [...selectedCards, card]
          : [selectedCards[0], card];
      setSelectedCards(next);
    }
    trackEvent("card_profile_compare", {
      profile_id: profileId,
      card_name: card.name,
      bank_name: card.bank?.title || "",
    });
    comparisonSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const DeleteCards = (id: string) => {
    const newCards: Card[] = selectedCards.filter((card) => card._id !== id);
    setSelectedCards(newCards);
  };

  if (!banks || !franchieses || !cards) return null;

  return (
    <div className="container mx-auto flex flex-col gap-16">
      <h1 className="text-center font-agrandir text-secondary font-bold text-2xl lg:text-4xl 2xl:text-6xl">
        COMPARADOR DE TARJETAS
      </h1>
      <div className="flex ">
        <Link href="/calculadoras">
          <Tag title="CALCULADORAS" />
        </Link>
      </div>
      <p className="text-center font-canva-sans text-tertiary text-lg lg:text-lg 2xl:text-3xl">
        Explora nuestro comparador de tarjetas bancarias y encuentra la opción
        que mejor se adapta a tus necesidades. Compara características, fichas
        técnicas, comisiones y valoraciones de distintas entidades. Toma
        decisiones más seguras y eficientes con información clara y detallada.
      </p>

      <CardUsageProfiles
        cards={cards}
        selectedCards={selectedCards}
        onApplyProfilePair={handleApplyProfilePair}
        onCompareSingleCard={handleCompareProfileCard}
      />

      {highlightedCards.length > 0 && (
        <section
          aria-labelledby="tarjetas-destacadas-titulo"
          className="rounded-3xl bg-tertiary-foreground/70 border border-secondary/20 p-5 md:p-8 flex flex-col gap-5"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
                <Sparkles className="size-4" />
                Selección rápida Colombia
              </span>
              <h2
                id="tarjetas-destacadas-titulo"
                className="font-agrandir font-bold text-xl md:text-2xl text-tertiary mt-0.5"
              >
                Tarjetas destacadas sin cuota de manejo y mejor puntaje
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCompareTopNoFee}
              className="self-start md:self-auto rounded-xl bg-secondary px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-background hover:bg-secondary/90 transition-colors cursor-pointer"
            >
              Comparar Top 2 sin cuota ($0)
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar tarjetas destacadas"
            className="flex flex-wrap gap-2"
          >
            {HIGHLIGHT_TABS.map((tab) => {
              const active = highlightFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setHighlightFilter(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs md:text-sm font-agrandir font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-secondary text-background"
                      : "bg-background text-tertiary border border-border hover:border-secondary/50"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {highlightedCards.map((card) => {
              const isSelected = selectedCards.some((c) => c._id === card._id);
              const zeroFee = isNoFeeCard(card);
              const safeApplyUrl = isSafeExternalUrl(card.applyUrl)
                ? card.applyUrl
                : null;

              return (
                <article
                  key={card._id}
                  className={`rounded-2xl bg-background p-4 border flex flex-col justify-between gap-4 transition-all ${
                    isSelected
                      ? "border-secondary shadow-md"
                      : "border-border hover:border-secondary/40"
                  }`}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-agrandir font-bold text-secondary uppercase">
                        {card.bank?.title || "Banco"} ·{" "}
                        {card.franchise?.name || "Tarjeta"}
                      </span>
                      {typeof card.score === "number" && (
                        <span className="rounded-full bg-green-100 text-green-800 px-2.5 py-0.5 text-xs font-agrandir font-bold">
                          {card.score}%
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      {card.image && (
                        <SanityImage
                          image={card.image}
                          alt={card.name}
                          width={80}
                          height={48}
                          sizes="80px"
                          className="w-20 h-12 rounded object-contain shrink-0"
                        />
                      )}
                      <div>
                        <h3 className="font-agrandir font-bold text-base text-tertiary leading-snug">
                          {card.name}
                        </h3>
                        {zeroFee && (
                          <span className="inline-flex items-center gap-1 text-xs font-canva-sans font-semibold text-green-700 mt-1">
                            <CheckCircle className="size-3.5" />
                            $0 cuota de manejo
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-canva-sans bg-tertiary-foreground/60 rounded-xl p-2.5">
                      <div>
                        <span className="text-tertiary/70 block">Cuota manejo</span>
                        <strong className="text-tertiary">
                          {typeof card.cuotaManejo === "number"
                            ? card.cuotaManejo === 0
                              ? "$0 COP/mes"
                              : `${formatCOP(card.cuotaManejo)}/mes`
                            : "Consultar"}
                        </strong>
                      </div>
                      <div>
                        <span className="text-tertiary/70 block">Tasa EA</span>
                        <strong className="text-tertiary">
                          {typeof card.tasaInteresEfectivaAnual === "number"
                            ? `${card.tasaInteresEfectivaAnual}% EA`
                            : "Consultar"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickCompareCard(card)}
                      className={`flex-1 rounded-xl px-3 py-2 text-xs font-agrandir font-bold transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-primary text-tertiary"
                          : "bg-secondary text-background hover:bg-secondary/90"
                      }`}
                    >
                      {isSelected ? "En comparativa" : "+ Comparar"}
                    </button>
                    {safeApplyUrl && (
                      <a
                        href={safeApplyUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored nofollow"
                        onClick={() =>
                          trackEvent("affiliate_click", {
                            item_type: "credit_card",
                            item_name: card.name,
                            bank_name: card.bank?.title || "",
                            placement: "comparador_destacadas",
                            destination_url: safeApplyUrl,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-secondary px-3 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-secondary/10"
                      >
                        Solicitar
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-10 gap-2.5 lg:gap-1.5 ">
        <div className="lg:col-span-3">
          <p className="font-agrandir font-bold text-secondary text-lg md:text-xl xl:text-xl text-left">
            Bancos
          </p>
          <Listbox
            value={selectedBank}
            onChange={(value: Bank) => {
              setSelectedBank(value);
              setSelectedCard(null);
            }}
          >
            <div className="relative">
              <ListboxButton className="flex items-center gap-2 border px-3 py-2 rounded cursor-pointer w-full bg-white">
                {selectedBank.asset && (
                  <SanityImage
                    image={selectedBank.asset}
                    alt={selectedBank.title}
                    width={24}
                    height={24}
                    sizes="24px"
                    className="w-6 h-6 rounded object-contain shrink-0"
                  />
                )}
                <span className="flex-1 text-left">{selectedBank.title}</span>
                <ChevronDown />
              </ListboxButton>
              <ListboxOptions className="absolute z-50 max-h-60 overflow-auto w-full border mt-1 rounded shadow bg-white">
                {banks.map((bank) => (
                  <ListboxOption
                    key={bank._id}
                    value={bank}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                  >
                    {bank.asset && (
                      <SanityImage
                        image={bank.asset}
                        alt={bank.title}
                        width={24}
                        height={24}
                        sizes="24px"
                        className="w-6 h-6 rounded object-contain shrink-0"
                      />
                    )}
                    {bank.title}
                  </ListboxOption>
                ))}
              </ListboxOptions>
            </div>
          </Listbox>
        </div>
        <div className="lg:col-span-3">
          <p className="font-agrandir font-bold text-secondary text-lg md:text-xl xl:text-xl text-left">
            Franquicia
          </p>

          <Listbox
            value={selectedFranchiese}
            onChange={(value: Franchise) => {
              setSelectedFranchiese(value);
              setSelectedCard(null);
            }}
          >
            <div className="relative">
              <ListboxButton className="flex items-center gap-2 border px-3 py-2 rounded cursor-pointer w-full bg-white">
                {selectedFranchiese.image && (
                  <SanityImage
                    image={selectedFranchiese.image}
                    alt={selectedFranchiese.name}
                    width={24}
                    height={24}
                    sizes="24px"
                    className="w-6 h-6 rounded object-contain shrink-0"
                  />
                )}
                <span className="flex-1 text-left">
                  {selectedFranchiese.name}
                </span>
                <ChevronDown />
              </ListboxButton>
              <ListboxOptions className=" absolute z-50 max-h-60 overflow-auto w-full border mt-1 rounded shadow bg-white">
                {franchieses.map((franchiese) => (
                  <ListboxOption
                    key={franchiese._id}
                    value={franchiese}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                  >
                    {franchiese.image && (
                      <SanityImage
                        image={franchiese.image}
                        alt={franchiese.name}
                        width={24}
                        height={24}
                        sizes="24px"
                        className="w-6 h-6 rounded object-contain shrink-0"
                      />
                    )}
                    {franchiese.name}
                  </ListboxOption>
                ))}
              </ListboxOptions>
            </div>
          </Listbox>
        </div>
        <div className="lg:col-span-4">
          <p className="font-agrandir font-bold text-secondary text-lg md:text-xl xl:text-xl text-left">
            Tarjeta
          </p>
          <Listbox value={selectedCard} onChange={setSelectedCard}>
            <div className="relative">
              <ListboxButton className="flex items-center gap-2 border px-3 py-2 rounded cursor-pointer w-full bg-white">
                {selectedCard ? (
                  <>
                    {selectedCard.image && (
                      <SanityImage
                        image={selectedCard.image}
                        alt={selectedCard.name}
                        width={24}
                        height={24}
                        sizes="24px"
                        className="w-6 h-6 rounded object-contain shrink-0"
                      />
                    )}
                    <span className="flex-1 text-left">
                      {selectedCard.name}
                    </span>
                  </>
                ) : (
                  <span className="flex-1 text-left">
                    Seleccione una tarjeta
                  </span>
                )}
                <ChevronDown />
              </ListboxButton>
              <ListboxOptions className=" absolute z-50 max-h-60 overflow-auto w-full border mt-1 rounded shadow bg-white">
                {cards
                  .filter(
                    (ele) =>
                      ele.franchise?.name === selectedFranchiese.name &&
                      ele.bank?.title === selectedBank.title,
                  )
                  .map((card) => (
                    <ListboxOption
                      key={card._id}
                      value={card}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                    >
                      {card.image && (
                        <SanityImage
                          image={card.image}
                          alt={card.name}
                          width={24}
                          height={24}
                          sizes="24px"
                          className="w-6 h-6 rounded object-contain shrink-0"
                        />
                      )}
                      {card.name}
                    </ListboxOption>
                  ))}
              </ListboxOptions>
            </div>
          </Listbox>
        </div>
      </div>

      <div className="flex flex-row bg-primary-foreground rounded-md p-2 gap-2 flex-wrap">
        {selectedCards?.map((card) => (
          <div
            className="flex flex-row gap-1 bg-secondary-background rounded-md w-auto px-3 py-1 cursor-pointer items-center"
            key={card._id}
            onClick={() => DeleteCards(card._id)}
          >
            {card.image && (
              <SanityImage
                image={card.image}
                alt={card.name}
                width={24}
                height={24}
                sizes="24px"
                className="w-6 h-6 rounded object-contain my-auto shrink-0"
              />
            )}
            <p>{card?.name}</p>
            <X className="size-6 my-auto" />
          </div>
        ))}
        {selectedCards?.length < 2 && (
          <div
            className="flex flex-row gap-1 bg-secondary-background rounded-md w-auto px-3 py-1 cursor-pointer items-center"
            onClick={AddCards}
          >
            <PlusIcon className="size-6 my-auto" />
          </div>
        )}
      </div>

      <div ref={comparisonSectionRef} id="ficha-tecnica" className=" w-full ">
        <h2 className="text-xl font-bold font-agrandir text-secondary mb-6">
          FICHA TÉCNICA
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2">
          <p className="hidden md:block font-bold font-agrandir self-end pb-10">
            VALORACIÓN:
          </p>
          <div className="flex flex-col items-center gap-3">
            {selectedCards[0]?.image && (
              <SanityImage
                image={selectedCards[0].image}
                alt={selectedCards[0]?.name || "Tarjeta seleccionada 1"}
                width={160}
                height={90}
                sizes="160px"
                className="w-[160px] h-[90px] rounded-md object-contain"
              />
            )}
            <div className="flex flex-col items-center md:items-start md:flex-row gap-1">
              <p className="font-bold text-center md:text-start">
                {selectedCards[0]?.name}
              </p>
              <span className="text-green-600 font-semibold text-lg">
                {selectedCards[0]?.score}%
              </span>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3">
            {selectedCards[1]?.image && (
              <SanityImage
                image={selectedCards[1].image}
                alt={selectedCards[1]?.name || "Tarjeta seleccionada 2"}
                width={160}
                height={90}
                sizes="160px"
                className="w-[160px] h-[90px] rounded-md object-contain"
              />
            )}
            <div className="flex  flex-col items-center md:items-start md:flex-row gap-1">
              <p className="font-bold text-center md:text-start">
                {selectedCards[1]?.name}
              </p>
              <span className="text-green-600 font-semibold text-lg">
                {selectedCards[1]?.score} %
              </span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-primary-foreground rounded-md p-2 ">
          <p className="font-bold font-agrandir self-end hidden md:block ">
            BANCO:
          </p>
          <p className="font-canva-sans self-end text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              BANCO:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]?.bank?.title}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              BANCO:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]?.bank?.title}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2">
          <p className="font-bold font-agrandir self-end hidden md:block ">
            FRANQUICIA:
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              FRANQUICIA:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]?.franchise?.name}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              FRANQUICIA:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]?.franchise?.name}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-primary-foreground rounded-md p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            TIPO DE TARJETA:
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              TIPO DE TARJETA:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]?.cardType?.toUpperCase()}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              TIPO DE TARJETA:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]?.cardType?.toUpperCase()}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2">
          <p className="font-bold font-agrandir self-end  hidden md:block">
            CUOTA DE MANEJO:
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              CUOTA DE MANEJO:
            </span>
            <br className="md:hidden" />
            {formatCOP(Number(selectedCards[0]?.cuotaManejo ?? "0"))}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              CUOTA DE MANEJO:
            </span>
            <br className="md:hidden" />
            {formatCOP(Number(selectedCards[1]?.cuotaManejo ?? "0"))}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-primary-foreground rounded-md p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            CUOTA DE EXOHONERABLE:
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              CUOTA DE EXOHONERABLE:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]?.cuotaManejoExohonerable}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              CUOTA DE EXOHONERABLE:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]?.cuotaManejoExohonerable}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            TASA DE INTERES E.A.:
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              TASA DE INTERES E.A.:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]?.tasaInteresEfectivaAnual}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              TASA DE INTERES E.A.:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]?.tasaInteresEfectivaAnual}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            ¿INTERESES A UNA CUOTA?:
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              ¿INTERESES A UNA CUOTA?:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]?.interesUnaCuota ? "SI" : "NO"}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              ¿INTERESES A UNA CUOTA?:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]?.interesUnaCuota ? "SI" : "NO"}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-primary-foreground rounded-md p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            SEGURO FRAUDE:
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              SEGURO FRAUDE:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]?.seguroFraude}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              SEGURO FRAUDE:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]?.seguroFraude}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            COSTO AVANCE:
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              COSTO AVANCE:
            </span>
            <br className="md:hidden" />
            {formatCOP(Number(selectedCards[0]?.costoAvance ?? "0"))}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              COSTO AVANCE:
            </span>
            <br className="md:hidden" />
            {formatCOP(Number(selectedCards[1]?.costoAvance ?? "0"))}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-primary-foreground rounded-md p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            COSTO TRANSACCIONES INTERNACIONALES (%):
          </p>
          <p className="font-canva-sans self-end  text-center my-auto">
            <span className="font-bold font-agrandir self-end md:hidden">
              COSTO TRANSACCIONES INTERNACIONALES (%):
            </span>
            <br className="md:hidden" />
            {selectedCards[0]?.costoTransaccionesInternacionales}{" "}
            {selectedCards[0] && "%"}
          </p>
          <p className="font-canva-sans self-end  text-center my-auto">
            <span className="font-bold font-agrandir self-end md:hidden">
              COSTO TRANSACCIONES INTERNACIONALES (%):
            </span>
            <br className="md:hidden" />
            {selectedCards[1]?.costoTransaccionesInternacionales}{" "}
            {selectedCards[1] && "%"}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2 h-full">
          <p className="font-bold font-agrandir self-end hidden md:flex h-full items-center">
            BENEFICIOS:
          </p>
          <div className="font-canva-sans self-end  text-center h-full">
            <span className="font-bold font-agrandir self-end md:hidden">
              BENEFICIOS:
            </span>
            <br className="md:hidden" />
            <ul className="list-disc pl-5">
              {selectedCards[0]?.benefits?.map((benefit, index) => (
                <li key={index} className="text-left">
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="font-canva-sans self-end  text-center h-full">
            <span className="font-bold font-agrandir self-end md:hidden">
              BENEFICIOS:
            </span>
            <br className="md:hidden" />
            <ul className="list-disc pl-5">
              {selectedCards[1]?.benefits?.map((benefit, index) => (
                <li key={index} className="text-left">
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-primary-foreground rounded-md p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            PROGRAMAS DE RECOMPENSAS:
          </p>
          <p className="font-canva-sans self-end  text-center my-auto">
            <span className="font-bold font-agrandir self-end md:hidden">
              PROGRAMAS DE RECOMPENSAS:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]?.programaRecompensas}
          </p>
          <p className="font-canva-sans self-end  text-center my-auto">
            <span className="font-bold font-agrandir self-end md:hidden">
              PROGRAMAS DE RECOMPENSAS:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]?.programaRecompensas}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2 h-full">
          <p className="font-bold font-agrandir self-end hidden md:flex h-full items-center">
            ALIANZAS:
          </p>
          <div className="font-canva-sans self-end  text-center h-full">
            <span className="font-bold font-agrandir self-end md:hidden">
              ALIANZAS:
            </span>
            <br className="md:hidden" />
            <ul className="list-disc pl-5">
              {selectedCards[0]?.alianzas?.map((benefit, index) => (
                <li key={index} className="text-left">
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="font-canva-sans self-end  text-center h-full">
            <span className="font-bold font-agrandir self-end md:hidden">
              ALIANZAS:
            </span>
            <br className="md:hidden" />
            <ul className="list-disc pl-5">
              {selectedCards[1]?.alianzas?.map((benefit, index) => (
                <li key={index} className="text-left">
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-primary-foreground rounded-md p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            INGRESO MINIMO:
          </p>
          <p className="font-canva-sans self-end  text-center my-auto">
            <span className="font-bold font-agrandir self-end md:hidden">
              INGRESO MINIMO:
            </span>
            <br className="md:hidden" />
            {formatCOP(Number(selectedCards[0]?.ingresoMinimo ?? "0"))}
          </p>
          <p className="font-canva-sans self-end  text-center my-auto">
            <span className="font-bold font-agrandir self-end md:hidden">
              INGRESO MINIMO:
            </span>
            <br className="md:hidden" />
            {formatCOP(Number(selectedCards[1]?.ingresoMinimo ?? "0"))}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            EDAD MINIMA:
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              EDAD MINIMA:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]?.edadMinima}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              EDAD MINIMA:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]?.edadMinima}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-primary-foreground rounded-md p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            CUPO MAXIMO:
          </p>
          <p className="font-canva-sans self-end  text-center my-auto">
            <span className="font-bold font-agrandir self-end md:hidden">
              CUPO MAXIMO:
            </span>
            <br className="md:hidden" />
            {formatCOP(Number(selectedCards[0]?.cupoMaximo ?? "0"))}
          </p>
          <p className="font-canva-sans self-end  text-center my-auto">
            <span className="font-bold font-agrandir self-end md:hidden">
              CUPO MAXIMO:
            </span>
            <br className="md:hidden" />
            {formatCOP(Number(selectedCards[1]?.cupoMaximo ?? "0"))}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            COMPRAS INTERNACIONALES:
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              COMPRAS INTERNACIONALES:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]
              ? selectedCards[0]?.comprasInternacionales
                ? "SI"
                : "NO"
              : ""}
          </p>
          <p className="font-canva-sans self-end  text-center ">
            <span className="font-bold font-agrandir self-end md:hidden">
              COMPRAS INTERNACIONALES:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]
              ? selectedCards[1]?.comprasInternacionales
                ? "SI"
                : "NO"
              : ""}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-primary-foreground rounded-md p-2">
          <p className="font-bold font-agrandir self-end hidden md:block">
            BANCA DIGITAL:
          </p>
          <p className="font-canva-sans self-end  text-center my-auto">
            <span className="font-bold font-agrandir self-end md:hidden">
              BANCA DIGITAL:
            </span>
            <br className="md:hidden" />
            {selectedCards[0]
              ? selectedCards[0]?.bancaDigital
                ? "SI"
                : "NO"
              : ""}
          </p>
          <p className="font-canva-sans self-end  text-center my-auto">
            <span className="font-bold font-agrandir self-end md:hidden">
              BANCA DIGITAL:
            </span>
            <br className="md:hidden" />
            {selectedCards[1]
              ? selectedCards[1]?.bancaDigital
                ? "SI"
                : "NO"
              : ""}
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-2 h-full">
          <p className="font-bold font-agrandir self-end hidden md:flex h-full items-center">
            SEGURIDAD:
          </p>
          <div className="font-canva-sans self-end  text-center h-full">
            <span className="font-bold font-agrandir self-end md:hidden">
              SEGURIDAD:
            </span>
            <br className="md:hidden" />
            <ul className="list-disc pl-5">
              {selectedCards[0]?.seguridad?.map((benefit, index) => (
                <li key={index} className="text-left">
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="font-canva-sans self-end  text-center h-full">
            <span className="font-bold font-agrandir self-end md:hidden">
              SEGURIDAD:
            </span>
            <br className="md:hidden" />
            <ul className="list-disc pl-5">
              {selectedCards[1]?.seguridad?.map((benefit, index) => (
                <li key={index} className="text-left">
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {(selectedCards[0] || selectedCards[1]) && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 bg-primary-foreground rounded-md p-3 mt-2 items-center">
            <p className="font-bold font-agrandir hidden md:block">
              SOLICITAR / SIGUIENTE PASO:
            </p>
            {[selectedCards[0], selectedCards[1]].map((card, idx) => {
              const safeApplyUrl = card && isSafeExternalUrl(card.applyUrl) ? card.applyUrl : null;
              return (
              <div key={card?._id ?? `empty-${idx}`} className="flex justify-center">
                {card ? (
                  safeApplyUrl ? (
                    <a
                      href={safeApplyUrl}
                      target="_blank"
                      rel="noopener noreferrer sponsored nofollow"
                      onClick={() =>
                        trackEvent("affiliate_click", {
                          item_type: "credit_card",
                          item_name: card.name,
                          bank_name: card.bank?.title || "",
                          placement: "comparador_de_tarjetas",
                          destination_url: safeApplyUrl,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-secondary hover:bg-primary/90 transition-colors"
                    >
                      {card.ctaLabel?.trim() || "Solicitar tarjeta"}
                      <ExternalLink className="size-3.5" />
                    </a>
                  ) : (
                    <Link
                      href="/recursos#diagnostico-financiero-1a1"
                      onClick={() =>
                        trackEvent("product_cta_click", {
                          product_id: "diagnostico-financiero-1a1",
                          source: "comparador_de_tarjetas",
                          card_name: card.name,
                        })
                      }
                      className="inline-flex items-center justify-center rounded-xl bg-secondary px-4 py-2 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
                    >
                      Evaluar en asesoría 1-a-1
                    </Link>
                  )
                ) : null}
              </div>
              );
            })}
          </div>
        )}
      </div>

      <p className="text-center font-canva-sans text-xs text-tertiary/75">
        {AFFILIATE_DISCLOSURE_TEXT}
      </p>

      <div id="comparador-plan-gratuito">
        <CalculatorResultCta calculatorId="comparador-tarjetas" />
      </div>

      <B2bSponsorNotice placement="comparador_de_tarjetas" />

      <FAQ data={CALCULATOR_FAQS["comparador-de-tarjetas"]} />

      <AdBanner
        dataAdFormat="auto"
        dataFullWidthResponsive={true}
        dataAdSlot="7506188604"
      />
    </div>
  );
};

export default ClientPage;
