"use client";

import React, { useState } from "react";
import { CheckCircle2, Download, FileSpreadsheet, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/gtag";
import { submitLeadMagnetSubscription } from "@/lib/leadMagnetClient";
import { LEAD_MAGNETS } from "@/lib/leadMagnets";

interface FreeMagnetMeta {
  slug: string;
  shortLabel: string;
  bestFor: string;
}

const FREE_MAGNET_ITEMS: FreeMagnetMeta[] = [
  {
    slug: "guia-presupuesto-50-30-20-colombia",
    shortLabel: "Presupuesto 50/30/20 + Control 4x1000",
    bestFor: "Organizar quincenas, gastos fijos y cuenta exenta (350 UVT)",
  },
  {
    slug: "comparativa-cdt-vs-cuenta-remunerada-colombia",
    shortLabel: "Comparador CDT vs. Cuenta Remunerada",
    bestFor: "Comparar retención (4% vs. 7%), liquidez y tasas EA reales",
  },
  {
    slug: "plan-salida-deudas-y-tarjetas-colombia",
    shortLabel: "Control de Tarjetas y Plan Salida de Deudas",
    bestFor: "Priorizar deudas (Avalancha vs. Bola de Nieve) y cuota de manejo",
  },
  {
    slug: "checklist-vivienda-vis-colombia",
    shortLabel: "Checklist Comprador de Vivienda VIS y Leasing",
    bestFor: "Validar cuota inicial, cesantías, escrituración y boleta fiscal",
  },
];

export default function FreeLeadMagnetsSection() {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    FREE_MAGNET_ITEMS[0].slug,
  );
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [message, setMessage] = useState("");

  const activeMagnet =
    LEAD_MAGNETS[selectedSlug] ??
    LEAD_MAGNETS["guia-presupuesto-50-30-20-colombia"];

  function handleSelectMagnet(slug: string) {
    setSelectedSlug(slug);
    setStatus("idle");
    setMessage("");
    trackEvent("recursos_free_magnet_select", { file_slug: slug });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanedEmail = email.trim();
    if (!cleanedEmail) return;

    setStatus("loading");
    setMessage("");

    try {
      const result = await submitLeadMagnetSubscription({
        email: cleanedEmail,
        source: `recursos_free_${selectedSlug}`,
        fileSlug: selectedSlug,
        trackingContext: { origin: "recursos_downsell" },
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
      id="plantillas-gratis"
      aria-labelledby="plantillas-gratis-titulo"
      className="rounded-3xl border-2 border-primary/50 bg-primary-foreground p-6 md:p-10 shadow-md flex flex-col gap-6"
    >
      <div className="flex flex-col gap-2">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary/35 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
          <Sparkles className="size-3.5" aria-hidden="true" />
          ¿Prefieres empezar gratis?
        </span>
        <h2
          id="plantillas-gratis-titulo"
          className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
        >
          Descarga gratis nuestras 4 plantillas base para Colombia (.CSV)
        </h2>
        <p className="font-canva-sans text-sm md:text-base text-tertiary/85 max-w-3xl">
          Si aún no estás listo para la versión PRO automatizada o el diagnóstico 1-a-1,
          elige cualquiera de nuestras plantillas base compatibles con Excel y Google
          Sheets y recíbela al instante en tu correo.
        </p>
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        role="radiogroup"
        aria-label="Selecciona una plantilla gratuita"
      >
        {FREE_MAGNET_ITEMS.map((item) => {
          const isSelected = selectedSlug === item.slug;
          return (
            <button
              key={item.slug}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelectMagnet(item.slug)}
              className={`rounded-2xl p-4 text-left border-2 transition-all cursor-pointer flex flex-col gap-1.5 ${
                isSelected
                  ? "border-secondary bg-white shadow-sm"
                  : "border-secondary/15 bg-white/60 hover:bg-white"
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary">
                <FileSpreadsheet className="size-4 shrink-0" aria-hidden="true" />
                Gratis · Excel / Sheets
              </span>
              <span className="font-agrandir font-bold text-sm text-tertiary">
                {item.shortLabel}
              </span>
              <span className="font-canva-sans text-xs text-tertiary/80 leading-snug">
                {item.bestFor}
              </span>
            </button>
          );
        })}
      </div>

      {status === "success" ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-white border border-secondary/25 p-4">
          <p className="flex items-center gap-2 text-sm font-canva-sans font-semibold text-secondary">
            <CheckCircle2 className="size-4 shrink-0 text-secondary" />
            {message}
          </p>
          <a
            href={`/api/files/${selectedSlug}`}
            onClick={() =>
              trackEvent("lead_magnet_download", {
                file_slug: selectedSlug,
                method: "recursos_manual_retry",
              })
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors shrink-0"
          >
            <Download className="size-4" aria-hidden="true" />
            Descargar {activeMagnet.title.split(":")[0]}
          </a>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <label htmlFor="recursos-free-email" className="sr-only">
            Correo electrónico para descargar plantilla gratuita
          </label>
          <input
            id="recursos-free-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com para descargar gratis"
            disabled={status === "loading"}
            className="w-full sm:flex-1 rounded-xl border border-secondary/25 bg-white px-4 py-3 text-sm font-canva-sans text-tertiary placeholder:text-tertiary/60 focus:outline-none focus:ring-2 focus:ring-secondary"
          />
          <Button
            type="submit"
            disabled={status === "loading"}
            className="rounded-xl bg-secondary px-6 py-3 text-sm font-agrandir font-bold text-white hover:bg-secondary/90 cursor-pointer shrink-0"
          >
            <Download className="size-4 mr-1.5" aria-hidden="true" />
            {status === "loading" ? "Preparando..." : "Descargar plantilla gratis"}
          </Button>
        </form>
      )}

      {status === "error" && (
        <p className="text-xs font-canva-sans font-medium text-red-700" role="alert">
          {message}
        </p>
      )}
    </section>
  );
}
