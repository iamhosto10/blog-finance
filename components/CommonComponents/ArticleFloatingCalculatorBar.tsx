"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, FileSpreadsheet, X } from "lucide-react";
import { trackEvent } from "@/lib/gtag";
import type { Blog } from "@/lib/interface";
import {
  resolveArticleCta,
  shouldShowArticleStickyBar,
  type ArticleSectionPath,
} from "@/lib/articleCta";

interface ArticleFloatingCalculatorBarProps {
  post: Blog;
  sectionPath: ArticleSectionPath;
}

export default function ArticleFloatingCalculatorBar({
  post,
  sectionPath,
}: ArticleFloatingCalculatorBarProps) {
  const showBarForArticle = shouldShowArticleStickyBar(post.body?.length);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isBottomCtaVisible, setIsBottomCtaVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (!showBarForArticle) return;

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 420);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    const ctaElement = document.getElementById("article-conversion-cta");
    let observer: IntersectionObserver | null = null;
    if (ctaElement && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          setIsBottomCtaVisible(entries.some((entry) => entry.isIntersecting));
        },
        { threshold: 0.1 },
      );
      observer.observe(ctaElement);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer?.disconnect();
    };
  }, [showBarForArticle]);

  if (!showBarForArticle || !isScrolled || isBottomCtaVisible || isDismissed) {
    return null;
  }

  const rec = resolveArticleCta(post, sectionPath);
  const articleSlug = post.slug?.current || "articulo";

  return (
    <div
      role="region"
      aria-label="Acceso rápido a calculadora recomendada"
      className="fixed bottom-4 inset-x-4 md:inset-x-auto md:right-6 md:max-w-md z-40"
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-primary bg-secondary px-4 py-3 text-white shadow-xl">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11px] font-agrandir font-bold uppercase tracking-wide text-primary">
            <Calculator className="size-3.5 shrink-0" />
            Herramienta recomendada
          </p>
          <Link
            href={rec.calculatorHref}
            onClick={() =>
              trackEvent("article_sticky_calculator_click", {
                article_slug: articleSlug,
                section_path: sectionPath,
                calculator_href: rec.calculatorHref,
                topic_key: rec.topicKey,
              })
            }
            className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-agrandir font-bold text-white hover:text-primary transition-colors truncate max-w-full"
          >
            <span className="truncate">{rec.calculatorLabel}</span>
            <ArrowRight className="size-4 shrink-0" />
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#article-conversion-cta"
            onClick={() =>
              trackEvent("article_sticky_lead_jump", {
                article_slug: articleSlug,
                section_path: sectionPath,
                lead_magnet_slug: rec.leadMagnetSlug,
              })
            }
            className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-agrandir font-bold text-secondary hover:bg-primary/90 transition-colors"
          >
            <FileSpreadsheet className="size-3.5" />
            Plantilla
          </a>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            aria-label="Ocultar barra de calculadora"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
