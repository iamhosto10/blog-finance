"use client";

import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  Compass,
  CreditCard,
  FileSpreadsheet,
  Home,
  TrendingUp,
} from "lucide-react";
import { trackEvent } from "@/lib/gtag";

const RECOVERY_CARDS = [
  {
    id: "rentabilidad",
    title: "Mejor cuenta hoy en Colombia",
    description:
      "Compara cuánto pagan Nu, Lulo, Pibank, Bold, Global66 y CDTs tras retención y 4x1000.",
    href: "/calculadoras/calculadora-de-rentabilidad",
    cta: "Comparar tasas EA",
    icon: TrendingUp,
  },
  {
    id: "tarjetas",
    title: "Comparador de 20 tarjetas",
    description:
      "Filtra tarjetas con $0 cuota de manejo, cashback, millas y tasas efectivas anuales.",
    href: "/calculadoras/comparador-de-tarjetas",
    cta: "Comparar tarjetas",
    icon: CreditCard,
  },
  {
    id: "guias",
    title: "Guías por meta financiera",
    description:
      "Encuentra calculadoras, artículos y plantillas gratuitas según tu objetivo actual.",
    href: "/guias",
    cta: "Explorar metas",
    icon: Compass,
  },
  {
    id: "recursos",
    title: "Plantillas PRO y Asesoría 1-a-1",
    description:
      "Descarga plantillas maestras en Excel/Sheets o agenda tu diagnóstico financiero.",
    href: "/recursos",
    cta: "Ver Recursos PRO",
    icon: FileSpreadsheet,
  },
];

export default function NotFound() {
  return (
    <section className="container mx-auto px-4 md:px-6 py-12 md:py-16 max-w-5xl space-y-8">
      <div className="rounded-3xl border-2 border-primary/40 bg-primary-foreground p-6 md:p-10 shadow-md text-center space-y-4">
        <span className="inline-flex items-center rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
          Error 404 · Página no encontrada
        </span>
        <h1 className="font-agrandir font-bold text-3xl md:text-5xl text-secondary">
          Esta página cambió de lugar o ya no existe
        </h1>
        <p className="font-canva-sans text-base md:text-lg text-tertiary max-w-2xl mx-auto">
          No te quedes varado: continúa hacia nuestras calculadoras más usadas, el hub de guías por meta o las plantillas financieras de Monopolombiano.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            onClick={() =>
              trackEvent("not_found_recovery_click", {
                target: "home",
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-secondary px-5 py-2.5 text-sm font-agrandir font-bold text-white hover:bg-secondary/90 transition-colors"
          >
            <Home className="size-4" />
            Ir al inicio
          </Link>
          <Link
            href="/calculadoras"
            onClick={() =>
              trackEvent("not_found_recovery_click", {
                target: "calculadoras",
              })
            }
            className="inline-flex items-center gap-2 rounded-xl border border-secondary/30 bg-white px-5 py-2.5 text-sm font-agrandir font-bold text-secondary hover:bg-secondary/5 transition-colors"
          >
            <Calculator className="size-4" />
            Ver las 15 calculadoras
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {RECOVERY_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.id}
              href={card.href}
              onClick={() =>
                trackEvent("not_found_recovery_click", {
                  target: card.id,
                })
              }
              className="group flex flex-col justify-between gap-3 rounded-2xl border border-secondary/20 bg-white p-5 shadow-sm hover:border-secondary transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary/25">
                    <Icon className="size-5 text-secondary" />
                  </span>
                  <h2 className="font-agrandir font-bold text-lg text-secondary group-hover:underline">
                    {card.title}
                  </h2>
                </div>
                <p className="font-canva-sans text-sm text-tertiary/85">
                  {card.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-agrandir font-bold text-secondary">
                {card.cta}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
