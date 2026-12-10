"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  CreditCard,
  FileSpreadsheet,
  Home,
  Landmark,
  PiggyBank,
  Sparkles,
} from "lucide-react";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import {
  filterFinancialGoals,
  GUIAS_FAQS,
  normalizeGoalFilter,
  type FinancialGoalFilter,
  type FinancialGoalId,
  type ResolvedFinancialGoal,
} from "@/lib/financialGoals";
import { trackEvent } from "@/lib/gtag";

interface GuiasClientProps {
  goals: ResolvedFinancialGoal[];
}

function getGoalIcon(id: FinancialGoalId) {
  switch (id) {
    case "ahorro-rentabilidad":
      return <PiggyBank className="size-6 text-secondary" />;
    case "deudas-tarjetas":
      return <CreditCard className="size-6 text-secondary" />;
    case "comprar-vivienda":
      return <Home className="size-6 text-secondary" />;
    case "impuestos-divisas":
      return <Landmark className="size-6 text-secondary" />;
  }
}

export default function GuiasClient({ goals }: GuiasClientProps) {
  const [activeFilter, setActiveFilter] = useState<FinancialGoalFilter>("all");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramMeta = params.get("meta");
    const hashMeta = window.location.hash.replace(/^#/, "");
    const resolved = normalizeGoalFilter(paramMeta || hashMeta);
    if (resolved !== "all") {
      setActiveFilter(resolved);
    }
  }, []);

  const visibleGoals = filterFinancialGoals(goals, activeFilter);

  function handleSelectFilter(filter: FinancialGoalFilter) {
    setActiveFilter(filter);
    trackEvent("guides_goal_filter", {
      goal_filter: filter,
    });
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 md:py-12 max-w-6xl space-y-12">
      {/* Hero */}
      <section className="rounded-3xl bg-primary-foreground border-2 border-primary/40 p-6 md:p-10 shadow-md">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <Compass className="size-3.5" />
            Rutas por meta financiera · Colombia
          </span>

          <h1
            id="guias-hub-titulo"
            className="font-agrandir font-bold text-3xl md:text-5xl text-secondary leading-tight"
          >
            Guías prácticas y calculadoras por meta financiera
          </h1>

          <p className="font-canva-sans text-base md:text-lg text-tertiary leading-relaxed">
            Encuentra en un solo lugar las 17 calculadoras gratuitas, los artículos clave y las plantillas descargables de Monopolombiano según lo que necesites resolver hoy: ahorrar mejor, salir de deudas, comprar vivienda o pagar menos en 4x1000 y dólar.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/calculadoras/calculadora-de-rentabilidad"
              onClick={() =>
                trackEvent("guides_calculator_click", {
                  calculator_slug: "calculadora-de-rentabilidad",
                  source: "guias_hero",
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-secondary px-5 py-3 text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
            >
              Comparar mejor cuenta hoy
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/recursos"
              onClick={() =>
                trackEvent("product_cta_click", {
                  product_id: "catalogo-recursos",
                  source: "guias_hero",
                })
              }
              className="inline-flex items-center gap-2 rounded-xl border border-secondary/30 bg-white px-5 py-3 text-sm font-agrandir font-bold text-secondary hover:bg-secondary/5 transition-colors"
            >
              <FileSpreadsheet className="size-4" />
              Ver Plantillas PRO y Asesoría 1-a-1
            </Link>
          </div>
        </div>
      </section>

      {/* Selector por meta */}
      <section aria-label="Filtrar guías por meta financiera" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-agrandir font-bold text-xl md:text-2xl text-secondary">
            Elige tu objetivo financiero
          </h2>
          <p className="font-canva-sans text-sm text-tertiary/80">
            15 herramientas y guías organizadas para tomar acción hoy
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Metas financieras en Colombia"
          className="flex flex-wrap gap-2.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === "all"}
            onClick={() => handleSelectFilter("all")}
            className={`rounded-full px-4 py-2 text-xs md:text-sm font-agrandir font-bold transition-colors cursor-pointer ${
              activeFilter === "all"
                ? "bg-secondary text-white shadow-sm"
                : "bg-white border border-secondary/25 text-secondary hover:bg-secondary/5"
            }`}
          >
            Todas las metas (4)
          </button>

          {goals.map((goal) => {
            const isSelected = activeFilter === goal.id;
            return (
              <button
                key={goal.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectFilter(goal.id)}
                className={`rounded-full px-4 py-2 text-xs md:text-sm font-agrandir font-bold transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-secondary text-white shadow-sm"
                    : "bg-white border border-secondary/25 text-secondary hover:bg-secondary/5"
                }`}
              >
                {goal.shortLabel}
              </button>
            );
          })}
        </div>
      </section>

      {/* Bloques por meta */}
      <div className="space-y-10">
        {visibleGoals.map((goal) => (
          <section
            key={goal.id}
            id={goal.id}
            aria-labelledby={`goal-heading-${goal.id}`}
            className="rounded-3xl border border-secondary/20 bg-white p-6 md:p-8 shadow-sm space-y-6"
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-secondary/10 pb-5">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/25">
                    {getGoalIcon(goal.id)}
                  </span>
                  <span className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
                    {goal.badge}
                  </span>
                </div>
                <h2
                  id={`goal-heading-${goal.id}`}
                  className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
                >
                  {goal.title}
                </h2>
                <p className="font-canva-sans text-sm md:text-base text-tertiary leading-relaxed">
                  {goal.description}
                </p>
              </div>

              <Link
                href={goal.proHighlightHref}
                onClick={() =>
                  trackEvent("product_cta_click", {
                    product_id: goal.proHighlightHref.split("#")[1] || goal.id,
                    source: `guias_goal_${goal.id}`,
                  })
                }
                className="inline-flex flex-col gap-1 rounded-2xl border-2 border-primary/50 bg-primary-foreground px-4 py-3 hover:border-secondary transition-colors shrink-0"
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase text-secondary">
                  <Sparkles className="size-3.5" />
                  Atajo PRO recomendado
                </span>
                <span className="font-agrandir font-bold text-sm text-secondary">
                  {goal.proHighlightTitle}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-canva-sans font-semibold text-tertiary underline decoration-primary decoration-2 underline-offset-4">
                  {goal.proHighlightLabel}
                  <ArrowRight className="size-3.5" />
                </span>
              </Link>
            </div>

            {/* Calculadoras de la meta */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 font-agrandir font-bold text-lg text-secondary">
                <Calculator className="size-5 text-secondary" />
                Calculadoras y comparadores gratuitos ({goal.calculators.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {goal.calculators.map((calc) => (
                  <Link
                    key={calc.slug}
                    href={calc.href}
                    onClick={() =>
                      trackEvent("guides_calculator_click", {
                        calculator_slug: calc.slug,
                        goal_id: goal.id,
                      })
                    }
                    className={`group flex flex-col justify-between gap-2 rounded-2xl border p-4 transition-all ${
                      calc.isFeatured
                        ? "border-primary/60 bg-tertiary-foreground/60 hover:border-secondary"
                        : "border-secondary/15 bg-background hover:border-secondary/40"
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="font-agrandir font-bold text-sm md:text-base text-secondary group-hover:underline">
                        {calc.label}
                      </span>
                      <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
                        {calc.summary}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-agrandir font-bold text-secondary">
                      Abrir herramienta
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Subcategorías y artículos recomendados */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 pt-2">
              <div className="lg:col-span-2 space-y-3">
                <h3 className="flex items-center gap-2 font-agrandir font-bold text-base text-secondary">
                  <BookOpen className="size-4 text-secondary" />
                  Secciones editoriales clave
                </h3>
                <div className="space-y-2.5">
                  {goal.subcategories.map((cat) => (
                    <Link
                      key={cat.href}
                      href={cat.href}
                      onClick={() =>
                        trackEvent("guides_category_click", {
                          category_href: cat.href,
                          goal_id: goal.id,
                        })
                      }
                      className="block rounded-xl border border-secondary/15 bg-tertiary-foreground/40 p-3.5 hover:border-secondary/40 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 font-agrandir font-bold text-sm text-secondary">
                        <span>{cat.label}</span>
                        <ArrowRight className="size-3.5 shrink-0" />
                      </div>
                      <p className="mt-1 font-canva-sans text-xs text-tertiary/85">
                        {cat.description}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-3 space-y-3">
                <h3 className="font-agrandir font-bold text-base text-secondary">
                  Artículos recomendados para esta meta
                </h3>
                {goal.articles.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2.5">
                    {goal.articles.map((article) => (
                      <Link
                        key={article.id}
                        href={article.href}
                        onClick={() =>
                          trackEvent("guides_article_click", {
                            article_href: article.href,
                            goal_id: goal.id,
                          })
                        }
                        className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-secondary/15 bg-white p-3.5 hover:border-secondary/45 transition-colors"
                      >
                        <div className="space-y-1">
                          {article.categoryLabel && (
                            <span className="inline-block rounded-full bg-primary/20 px-2.5 py-0.5 text-[11px] font-agrandir font-bold uppercase text-secondary">
                              {article.categoryLabel}
                            </span>
                          )}
                          <p className="font-agrandir font-bold text-sm text-secondary group-hover:underline">
                            {article.title}
                          </p>
                          {article.excerpt && (
                            <p className="font-canva-sans text-xs text-tertiary/80 line-clamp-2">
                              {article.excerpt}
                            </p>
                          )}
                        </div>
                        <ArrowRight className="size-4 text-secondary shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-secondary/25 p-4 font-canva-sans text-sm text-tertiary/80">
                    Explora las secciones editoriales recomendadas a la izquierda para ver todos los artículos actualizados sobre {goal.shortLabel.toLowerCase()}.
                  </div>
                )}
              </div>
            </div>

            {/* Lead magnet gratuito + enlace PRO */}
            <CalculatorResultCta
              calculatorId={goal.leadMagnetCtaId}
              contextLabel={goal.shortLabel}
            />
          </section>
        ))}
      </div>

      {/* Preguntas frecuentes */}
      <section className="rounded-3xl border border-secondary/20 bg-white p-6 md:p-8 shadow-sm">
        <FAQ data={GUIAS_FAQS} />
      </section>
    </div>
  );
}
