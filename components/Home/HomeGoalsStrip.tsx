"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { trackEvent } from "@/lib/gtag";

const HOME_GOAL_SHORTCUTS = [
  {
    id: "ahorro-rentabilidad",
    label: "Ahorro y Rentabilidad",
    href: "/guias#ahorro-rentabilidad",
  },
  {
    id: "deudas-tarjetas",
    label: "Deudas y Tarjetas",
    href: "/guias#deudas-tarjetas",
  },
  {
    id: "comprar-vivienda",
    label: "Comprar Vivienda",
    href: "/guias#comprar-vivienda",
  },
  {
    id: "impuestos-divisas",
    label: "Impuestos y Dólar",
    href: "/guias#impuestos-divisas",
  },
];

export default function HomeGoalsStrip() {
  return (
    <div className="mt-6 rounded-2xl border border-secondary/15 bg-white/95 p-4 md:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-primary/25 p-2 text-secondary shrink-0">
          <Compass className="size-5" />
        </span>
        <div>
          <p className="font-agrandir font-bold text-sm md:text-base text-secondary">
            ¿Buscas una ruta rápida según tu meta financiera?
          </p>
          <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
            Entra directo al hub de Guías por Meta con las 15 calculadoras y plantillas gratuitas agrupadas.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {HOME_GOAL_SHORTCUTS.map((goal) => (
          <Link
            key={goal.id}
            href={goal.href}
            onClick={() =>
              trackEvent("home_guides_goal_click", {
                goal_id: goal.id,
                location: "home_introduction_strip",
              })
            }
            className="rounded-xl border border-secondary/20 bg-primary-foreground px-3 py-1.5 text-xs font-agrandir font-bold text-secondary hover:border-secondary hover:bg-primary/20 transition-colors"
          >
            {goal.label}
          </Link>
        ))}
        <Link
          href="/guias"
          onClick={() =>
            trackEvent("home_guides_goal_click", {
              goal_id: "all",
              location: "home_introduction_strip",
            })
          }
          className="inline-flex items-center gap-1 rounded-xl bg-secondary px-3.5 py-1.5 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
        >
          Ver hub /guias
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
