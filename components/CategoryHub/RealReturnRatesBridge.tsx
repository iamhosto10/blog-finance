"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, FileSpreadsheet, Flame } from "lucide-react";
import { trackEvent } from "@/lib/gtag";

export default function RealReturnRatesBridge() {
  return (
    <section
      id="puente-rentabilidad-real"
      aria-labelledby="puente-rentabilidad-real-titulo"
      className="rounded-2xl border-2 border-secondary/20 bg-white p-5 md:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
    >
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/25 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
          <Flame className="size-3.5" aria-hidden="true" />
          Tasas EA vs. Inflación IPC Colombia
        </span>
        <h2
          id="puente-rentabilidad-real-titulo"
          className="font-agrandir font-bold text-lg md:text-xl text-secondary"
        >
          ¿Tu CDT, cuenta remunerada o FIC realmente le gana a la inflación?
        </h2>
        <p className="font-canva-sans text-sm text-tertiary/90">
          Usa el simulador de rentabilidad real con fórmula de Fisher (descontando IPC,
          retención del 4% o 7% y 4x1000) o organiza todo tu portafolio en Excel/Google Sheets.
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5 shrink-0">
        <Link
          href="/calculadoras/calculadora-de-rentabilidad#rentabilidad-real-inflacion"
          onClick={() =>
            trackEvent("rates_real_return_bridge_click", {
              target: "real_return_simulator",
              source: "tasas_de_interes_hub",
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-xs md:text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
        >
          Simular rentabilidad real vs. IPC
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link
          href="/recursos#plantilla-finanzas-colombia"
          onClick={() =>
            trackEvent("product_cta_click", {
              product_id: "plantilla-finanzas-colombia",
              source: "tasas_de_interes_bridge",
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs md:text-sm font-agrandir font-bold text-secondary hover:bg-primary/90 transition-colors"
        >
          <FileSpreadsheet className="size-4" aria-hidden="true" />
          Plantilla PRO ($39.000 COP)
        </Link>
      </div>
    </section>
  );
}
