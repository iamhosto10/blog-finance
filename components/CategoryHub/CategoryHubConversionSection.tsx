"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Compass,
  Download,
  FileSpreadsheet,
  FolderOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ArticleSectionPath } from "@/lib/articleCta";
import { getCategoryHubConfig } from "@/lib/categoryHubs";
import { trackEvent } from "@/lib/gtag";
import { submitLeadMagnetSubscription } from "@/lib/leadMagnetClient";

interface CategoryHubConversionSectionProps {
  sectionPath: ArticleSectionPath;
}

export default function CategoryHubConversionSection({
  sectionPath,
}: CategoryHubConversionSectionProps) {
  const config = getCategoryHubConfig(sectionPath);
  const downloadHref = `/api/files/${config.leadMagnetSlug}`;
  const inputId = `hub-lead-${sectionPath}`;

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanedEmail = email.trim();
    if (!cleanedEmail) return;

    setStatus("loading");
    setMessage("");

    try {
      const result = await submitLeadMagnetSubscription({
        email: cleanedEmail,
        source: config.subscribeSource,
        fileSlug: config.leadMagnetSlug,
        trackingContext: {
          section_path: sectionPath,
          hub: "category_top",
        },
      });

      if (result.ok) {
        setStatus("success");
        setMessage(result.message);
        setEmail("");
      } else {
        setStatus("error");
        setMessage(result.message);
      }
    } catch {
      setStatus("error");
      setMessage("Error de conexión. Intenta nuevamente en unos segundos.");
    }
  }

  return (
    <section
      id="herramientas-y-subcategorias"
      aria-label={`Subcategorías, calculadoras y plantilla recomendada de ${config.sectionTitle}`}
      className="rounded-3xl border-2 border-primary/40 bg-primary-foreground p-6 md:p-8 shadow-md flex flex-col gap-6"
    >
      {/* Explorador rápido de subcategorías */}
      <div className="flex flex-col gap-3 border-b border-secondary/15 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <FolderOpen className="size-3.5" aria-hidden="true" />
            {config.badge}
          </span>
          <Link
            href="/guias"
            onClick={() =>
              trackEvent("category_guides_hub_click", {
                section_path: sectionPath,
                source: "category_hub_top",
              })
            }
            className="inline-flex items-center gap-1.5 text-xs md:text-sm font-agrandir font-bold text-secondary hover:underline"
          >
            <Compass className="size-4" aria-hidden="true" />
            Explorar guías por meta financiera →
          </Link>
        </div>

        <h2 className="font-agrandir font-bold text-xl md:text-2xl text-secondary">
          Explora temas y herramientas clave de {config.sectionTitle}
        </h2>

        <nav aria-label={`Subcategorías de ${config.sectionTitle}`}>
          <ul className="flex flex-wrap gap-2">
            {config.subcategories.map((sub) => (
              <li key={sub.slug}>
                <Link
                  href={sub.href}
                  onClick={() =>
                    trackEvent("category_subcategory_click", {
                      section_path: sectionPath,
                      subcategory_slug: sub.slug,
                    })
                  }
                  className="inline-flex items-center rounded-full border border-secondary/20 bg-white px-3.5 py-1.5 text-xs md:text-sm font-canva-sans font-semibold text-secondary hover:bg-primary/20 hover:border-secondary/40 transition-colors"
                >
                  {sub.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* 3 Calculadoras de mayor afinidad */}
      <div className="flex flex-col gap-3 border-b border-secondary/15 pb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
          <Calculator className="size-4" aria-hidden="true" />
          Calculadoras recomendadas para esta sección
        </span>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {config.recommendedCalculators.map((calc) => (
            <Link
              key={calc.href}
              href={calc.href}
              onClick={() =>
                trackEvent("category_cta_click", {
                  section_path: sectionPath,
                  calculator_href: calc.href,
                })
              }
              className="group rounded-2xl border border-secondary/15 bg-white p-4 flex flex-col justify-between gap-3 hover:border-secondary/40 hover:shadow-sm transition-all"
            >
              <div className="space-y-1">
                <h3 className="font-agrandir font-bold text-sm md:text-base text-secondary group-hover:underline">
                  {calc.label}
                </h3>
                <p className="font-canva-sans text-xs md:text-sm text-tertiary/85 leading-relaxed">
                  {calc.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-agrandir font-bold text-secondary">
                Abrir herramienta
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Lead magnet + enlace PRO */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
            <FileSpreadsheet className="size-4" aria-hidden="true" />
            Recurso descargable gratis (Excel / Google Sheets)
          </span>

          <Link
            href={config.proHref}
            onClick={() =>
              trackEvent("product_cta_click", {
                product_id: config.proProductId,
                source: `category_hub_${sectionPath}`,
              })
            }
            className="inline-flex items-center gap-1 text-xs md:text-sm font-canva-sans font-semibold text-secondary underline decoration-primary decoration-2 underline-offset-4 hover:text-secondary/80"
          >
            {config.proLabel}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-1">
          <h3 className="font-agrandir font-bold text-base md:text-lg text-secondary">
            {config.headline}
          </h3>
          <p className="font-canva-sans text-sm text-tertiary/90">
            {config.description}
          </p>
        </div>

        {status === "success" ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-white/95 border border-secondary/20 p-4">
            <p className="flex items-center gap-2 text-sm font-canva-sans font-semibold text-secondary">
              <CheckCircle2 className="size-4 shrink-0 text-secondary" aria-hidden="true" />
              {message}
            </p>
            <a
              href={downloadHref}
              onClick={() =>
                trackEvent("lead_magnet_download", {
                  section_path: sectionPath,
                  file_slug: config.leadMagnetSlug,
                  method: "manual_retry",
                })
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors shrink-0"
            >
              <Download className="size-4" aria-hidden="true" />
              Descargar archivo ahora
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <label htmlFor={inputId} className="sr-only">
              Tu correo electrónico para descargar la plantilla
            </label>
            <input
              id={inputId}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu-correo@ejemplo.com"
              disabled={status === "loading"}
              className="flex-1 rounded-xl border border-secondary/25 bg-white px-4 py-2.5 text-sm font-canva-sans text-tertiary placeholder:text-tertiary/50 focus:outline-none focus:ring-2 focus:ring-secondary"
            />
            <Button
              type="submit"
              variant="secondary"
              disabled={status === "loading"}
              className="rounded-xl px-5 py-2.5 h-auto font-agrandir font-bold text-xs md:text-sm cursor-pointer shrink-0"
            >
              <Download className="size-4" aria-hidden="true" />
              {status === "loading" ? "Enviando..." : config.buttonLabel}
            </Button>
          </form>
        )}

        {status === "error" && message && (
          <p role="alert" className="text-xs font-canva-sans text-red-700">
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
