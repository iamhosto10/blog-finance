"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileSpreadsheet,
  Home,
  ShieldCheck,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import {
  type BrebPaymentInstructions,
  findRecursoById,
  RECURSOS_CATALOG,
  RECURSOS_FAQS,
  RECURSOS_FINDER_OPTIONS,
  RECURSOS_TIER_COMPARISON,
  RecursoItem,
} from "@/lib/recursos";
import { FREE_LEAD_MAGNET_OPTIONS } from "@/lib/leadMagnets";
import { submitLeadMagnetSubscription } from "@/lib/leadMagnetClient";
import { trackEvent } from "@/lib/gtag";
import { Button } from "@/components/ui/button";

function getProductIcon(id: string) {
  switch (id) {
    case "plantilla-finanzas-colombia":
      return <FileSpreadsheet className="size-7 text-secondary" />;
    case "kit-comprador-vivienda":
      return <Home className="size-7 text-secondary" />;
    default:
      return <CalendarCheck className="size-7 text-secondary" />;
  }
}

export default function RecursosClient() {
  const [selectedId, setSelectedId] = useState<string>(RECURSOS_CATALOG[0].id);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [paymentPreference, setPaymentPreference] = useState(
    "Transferencia Bre-B (inmediata)",
  );
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [brebDetails, setBrebDetails] = useState<{
    breb: BrebPaymentInstructions;
    productTitle: string;
    priceFormatted: string;
    submittedEmail: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [finderId, setFinderId] = useState<string>(RECURSOS_FINDER_OPTIONS[0].id);
  const [freeSlug, setFreeSlug] = useState<string>(FREE_LEAD_MAGNET_OPTIONS[0].slug);
  const [freeEmail, setFreeEmail] = useState("");
  const [freeStatus, setFreeStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [freeFeedback, setFreeFeedback] = useState("");
  const formRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramId = params.get("producto");
    const hashId = window.location.hash.replace(/^#/, "");
    const match =
      (paramId && findRecursoById(paramId)) ||
      (hashId && findRecursoById(hashId));
    if (match) {
      setSelectedId(match.id);
    }
  }, []);

  const selectedProduct =
    RECURSOS_CATALOG.find((item) => item.id === selectedId) ?? RECURSOS_CATALOG[0];

  const activeFinder =
    RECURSOS_FINDER_OPTIONS.find((item) => item.id === finderId) ??
    RECURSOS_FINDER_OPTIONS[0];
  const recommendedByFinder =
    findRecursoById(activeFinder.recommendedProductId) ?? RECURSOS_CATALOG[0];

  function handleSelectFinder(optionId: string) {
    const opt = RECURSOS_FINDER_OPTIONS.find((item) => item.id === optionId);
    if (!opt) return;
    setFinderId(opt.id);
    setSelectedId(opt.recommendedProductId);
    setStatus("idle");
    setFeedback("");
    setBrebDetails(null);
    trackEvent("recursos_finder_select", {
      finder_id: opt.id,
      recommended_product_id: opt.recommendedProductId,
    });
  }

  function handleSelectProduct(item: RecursoItem) {
    setSelectedId(item.id);
    setStatus("idle");
    setFeedback("");
    setBrebDetails(null);
    setCopiedKey(false);
    trackEvent("product_cta_click", {
      product_id: item.id,
      product_kind: item.kind,
      price_cop: item.priceCop,
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleCopyBrebKey(key: string) {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2500);
    } catch {
      setCopiedKey(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");
    setBrebDetails(null);
    setCopiedKey(false);

    const submittedEmail = email.trim();

    try {
      const res = await fetch("/api/recursos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: submittedEmail,
          productId: selectedId,
          paymentPreference,
          notes: notes.trim(),
        }),
      });

      const data = await res.json();

      if (res.ok && data.ok) {
        setStatus("success");
        setFeedback(
          `¡Solicitud recibida para "${data.productTitle}"! También enviamos estos datos de pago Bre-B a ${submittedEmail}.`,
        );
        if (data.breb) {
          setBrebDetails({
            breb: data.breb,
            productTitle: data.productTitle || selectedProduct.title,
            priceFormatted: data.priceFormatted || selectedProduct.priceFormatted,
            submittedEmail,
          });
        }
        trackEvent("service_inquiry", {
          product_id: selectedId,
          price_cop: selectedProduct.priceCop,
          payment_preference: paymentPreference,
          source: "recursos_page",
        });
        setName("");
        setEmail("");
        setNotes("");
      } else {
        setStatus("error");
        setFeedback(data.error || "No pudimos registrar tu solicitud. Intenta de nuevo.");
      }
    } catch {
      setStatus("error");
      setFeedback("Error de conexión. Inténtalo nuevamente en unos segundos.");
    }
  }

  const selectedFreeResource =
    FREE_LEAD_MAGNET_OPTIONS.find((item) => item.slug === freeSlug) ??
    FREE_LEAD_MAGNET_OPTIONS[0];

  async function handleFreeDownloadSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanedEmail = freeEmail.trim();
    if (!cleanedEmail) return;

    setFreeStatus("loading");
    setFreeFeedback("");

    try {
      const result = await submitLeadMagnetSubscription({
        email: cleanedEmail,
        source: "recursos_downsell_free",
        fileSlug: selectedFreeResource.slug,
        trackingContext: { placement: "recursos_downsell" },
      });

      if (result.ok) {
        setFreeStatus("success");
        setFreeFeedback(result.message);
        setFreeEmail("");
      } else {
        setFreeStatus("error");
        setFreeFeedback(result.message);
      }
    } catch {
      setFreeStatus("error");
      setFreeFeedback("Error de conexión. Inténtalo nuevamente en unos segundos.");
    }
  }

  return (
    <div className="container mx-auto px-4 md:px-8 py-6 md:py-10 flex flex-col gap-12">
      {/* Hero */}
      <section className="rounded-3xl bg-primary-background text-background p-6 md:p-12 shadow-lg">
        <div className="max-w-3xl flex flex-col gap-4">
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-primary text-tertiary px-4 py-1 text-xs font-agrandir font-bold tracking-wide uppercase">
            <Sparkles className="size-4" />
            Herramientas PRO para Colombia
          </span>
          <h1 className="font-agrandir font-bold text-3xl md:text-5xl leading-tight">
            Plantillas financieras y asesoría 1-a-1 pensadas para tu bolsillo en Colombia
          </h1>
          <p className="font-canva-sans text-base md:text-lg text-background/90">
            Pasa de hacer cuentas sueltas a tener claridad total sobre tus deudas, el 4x1000, tus
            ahorros en bancos digitales y la compra de tu vivienda. Sin fórmulas genéricas ni
            modelos de otros países.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2 text-sm font-canva-sans text-background/95">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-primary" />
              Pago inmediato en COP por Bre-B (desde cualquier banco o billetera)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-primary" />
              Creado con datos y tasas de Colombia 2026
            </span>
          </div>
        </div>
      </section>

      {/* Recomendador rápido de 5 segundos */}
      <section
        id="recomendador-recursos"
        aria-labelledby="recomendador-titulo"
        className="rounded-3xl border border-secondary/20 bg-primary-foreground p-5 md:p-7 shadow-sm flex flex-col gap-4"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
              <Sparkles className="size-3.5" />
              Recomendador rápido · 5 segundos
            </span>
            <h2
              id="recomendador-titulo"
              className="font-agrandir font-bold text-xl md:text-2xl text-secondary mt-2"
            >
              ¿Qué quieres resolver primero hoy?
            </h2>
          </div>
          <p className="font-canva-sans text-xs md:text-sm text-tertiary/80">
            Elige tu objetivo y pre-seleccionamos el recurso ideal para ti.
          </p>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          role="tablist"
          aria-label="Objetivos financieros en Colombia"
        >
          {RECURSOS_FINDER_OPTIONS.map((opt) => {
            const active = opt.id === activeFinder.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectFinder(opt.id)}
                className={`rounded-2xl p-4 text-left border-2 transition-all cursor-pointer flex flex-col gap-1 ${
                  active
                    ? "border-secondary bg-white shadow-md"
                    : "border-secondary/15 bg-white/80 hover:border-secondary/40"
                }`}
              >
                <span className="font-agrandir font-bold text-sm text-secondary">
                  {opt.goalLabel}
                </span>
                <span className="font-canva-sans text-xs text-tertiary/80 leading-snug">
                  {opt.shortPrompt}
                </span>
              </button>
            );
          })}
        </div>

        <div
          data-testid="recursos-finder-recommendation"
          className="rounded-2xl bg-white border border-secondary/20 p-4 md:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <p className="text-xs font-agrandir font-bold uppercase text-secondary">
              Recomendación ideal · {recommendedByFinder.priceFormatted}
            </p>
            <h3 className="font-agrandir font-bold text-base md:text-lg text-tertiary">
              {recommendedByFinder.title}
            </h3>
            <p className="font-canva-sans text-xs md:text-sm text-tertiary/85">
              {activeFinder.reason}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setFreeSlug(activeFinder.freeAlternativeSlug);
                setFreeStatus("idle");
                setFreeFeedback("");
                document
                  .getElementById("recursos-gratuitos")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="rounded-xl border border-secondary/25 bg-primary-foreground px-3.5 py-2 text-xs font-agrandir font-bold text-secondary hover:bg-primary/20 cursor-pointer"
            >
              {activeFinder.freeAlternativeLabel}
            </button>
            <Button
              type="button"
              variant="primary"
              onClick={() => handleSelectProduct(recommendedByFinder)}
              className="rounded-xl px-4 py-2 text-xs font-agrandir font-bold cursor-pointer"
            >
              Solicitar ahora ({recommendedByFinder.priceFormatted})
            </Button>
          </div>
        </div>
      </section>

      {/* Catálogo de 3 productos/servicios */}
      <section aria-labelledby="catalogo-recursos-titulo" className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div>
            <h2
              id="catalogo-recursos-titulo"
              className="font-agrandir font-bold text-2xl md:text-4xl text-secondary"
            >
              Elige el recurso ideal para tu meta
            </h2>
            <p className="font-canva-sans text-sm md:text-base text-tertiary/80 mt-1">
              Selecciona una plantilla PRO o reserva tu diagnóstico personalizado 1-a-1.
            </p>
          </div>
          <Link
            href="/calculadoras"
            className="inline-flex items-center gap-1.5 text-sm font-agrandir font-bold text-secondary hover:underline"
          >
            ¿Prefieres empezar gratis? Ir a calculadoras
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {RECURSOS_CATALOG.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <article
                key={item.id}
                id={item.id}
                className={`rounded-2xl bg-tertiary-foreground p-6 flex flex-col justify-between gap-6 border-2 transition-all ${
                  isSelected
                    ? "border-secondary shadow-xl"
                    : "border-transparent hover:border-secondary/40 shadow-sm"
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="size-12 rounded-xl bg-background flex items-center justify-center shadow-xs">
                      {getProductIcon(item.id)}
                    </div>
                    <span className="rounded-full bg-primary px-3 py-1 text-xs font-agrandir font-bold text-tertiary">
                      {item.badge}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary/80">
                      {item.subtitle}
                    </p>
                    <h3 className="font-agrandir font-bold text-xl text-tertiary mt-1">
                      {item.title}
                    </h3>
                  </div>

                  <div className="rounded-xl bg-background p-4 border border-border">
                    <p className="font-agrandir font-bold text-3xl text-secondary">
                      {item.priceFormatted}
                    </p>
                    <p className="font-canva-sans text-xs text-tertiary/75 mt-0.5">
                      {item.billingLabel}
                    </p>
                  </div>

                  <p className="font-canva-sans text-sm text-tertiary leading-relaxed">
                    {item.description}
                  </p>

                  <ul className="flex flex-col gap-2">
                    {item.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2 text-xs md:text-sm font-canva-sans text-tertiary"
                      >
                        <CheckCircle2 className="size-4 text-secondary shrink-0 mt-0.5" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-3 pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => handleSelectProduct(item)}
                    className="w-full rounded-xl py-6 font-agrandir font-bold cursor-pointer"
                  >
                    {item.ctaLabel}
                  </Button>
                  <Link
                    href={item.relatedCalculatorHref}
                    className="text-center text-xs font-canva-sans font-semibold text-secondary hover:underline"
                  >
                    {item.relatedCalculatorLabel}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Garantía y pilares de valor */}
      <section
        aria-labelledby="valor-garantia-titulo"
        className="rounded-3xl bg-tertiary-foreground/80 border border-secondary/15 p-6 md:p-8 flex flex-col gap-5"
      >
        <h2
          id="valor-garantia-titulo"
          className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
        >
          ¿Por qué estas herramientas te ahorran tiempo y dinero desde el día 1?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-background p-5 flex flex-col gap-2 border border-border">
            <ShieldCheck className="size-6 text-secondary" />
            <h3 className="font-agrandir font-bold text-base text-tertiary">
              100% reglas de Colombia
            </h3>
            <p className="font-canva-sans text-sm text-tertiary/80 leading-relaxed">
              Incluye tope UVT del 4x1000, retención en cuentas remuneradas, UVR, cesantías y
              gastos de escrituración reales, sin plantillas adaptadas de EE. UU.
            </p>
          </div>
          <div className="rounded-2xl bg-background p-5 flex flex-col gap-2 border border-border">
            <Clock className="size-6 text-secondary" />
            <h3 className="font-agrandir font-bold text-base text-tertiary">
              Pago único y entrega el mismo día
            </h3>
            <p className="font-canva-sans text-sm text-tertiary/80 leading-relaxed">
              Sin suscripciones ni renovaciones sorpresa. Pagas una sola vez por Bre-B y recibes
              Excel + Google Sheets con actualizaciones incluidas.
            </p>
          </div>
          <div className="rounded-2xl bg-background p-5 flex flex-col gap-2 border border-border">
            <CheckCircle2 className="size-6 text-secondary" />
            <h3 className="font-agrandir font-bold text-base text-tertiary">
              Acompañamiento real por correo
            </h3>
            <p className="font-canva-sans text-sm text-tertiary/80 leading-relaxed">
              Si te trabas configurando una tasa o escenario en la plantilla, nos respondes el
              correo y te ayudamos a ajustarla a tu caso colombiano.
            </p>
          </div>
        </div>
      </section>

      {/* Comparativa rápida Gratis vs PRO vs 1-a-1 */}
      <section
        id="comparativa-planes"
        aria-labelledby="comparativa-planes-titulo"
        className="rounded-3xl border border-secondary/20 bg-white p-5 md:p-8 shadow-sm space-y-4"
      >
        <div>
          <h2
            id="comparativa-planes-titulo"
            className="font-agrandir font-bold text-xl md:text-2xl text-secondary"
          >
            Compara de un vistazo: Gratis (.CSV) vs. Plantillas PRO vs. Diagnóstico 1-a-1
          </h2>
          <p className="font-canva-sans text-xs md:text-sm text-tertiary/80 mt-1">
            Empieza sin costo si quieres probar la estructura básica o da el salto a hojas automatizadas y asesoría directa.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-secondary/15">
          <table className="w-full text-left border-collapse text-xs md:text-sm font-canva-sans">
            <thead>
              <tr className="bg-primary-foreground text-secondary font-agrandir">
                <th className="p-3 border-b border-secondary/15">Qué incluye</th>
                <th className="p-3 border-b border-secondary/15">Plantillas Gratis (.CSV)</th>
                <th className="p-3 border-b border-secondary/15">Plantillas PRO ($39.000)</th>
                <th className="p-3 border-b border-secondary/15">Diagnóstico 1-a-1 ($110.000)</th>
              </tr>
            </thead>
            <tbody>
              {RECURSOS_TIER_COMPARISON.map((row) => (
                <tr
                  key={row.feature}
                  className="border-b border-secondary/10 odd:bg-white even:bg-tertiary-foreground/40"
                >
                  <td className="p-3 font-agrandir font-bold text-tertiary">{row.feature}</td>
                  <td className="p-3 text-tertiary/85">{row.freeCsv}</td>
                  <td className="p-3 font-semibold text-secondary">{row.proTemplate}</td>
                  <td className="p-3 font-semibold text-secondary">{row.oneOnOne}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Formulario rápido de solicitud / reserva */}
      <section
        ref={formRef}
        id="solicitar-recurso"
        aria-labelledby="solicitud-titulo"
        className="rounded-3xl border-2 border-secondary/25 bg-card p-6 md:p-10 shadow-md"
      >
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-2 flex flex-col gap-4">
            <span className="text-xs font-agrandir font-bold uppercase tracking-wider text-secondary">
              Paso final · Reserva sin riesgo
            </span>
            <h2
              id="solicitud-titulo"
              className="font-agrandir font-bold text-2xl md:text-3xl text-tertiary"
            >
              Solicita tu plantilla o agenda tu diagnóstico
            </h2>
            <p className="font-canva-sans text-sm text-tertiary/80 leading-relaxed">
              Déjanos tus datos y el recurso seleccionado. Al enviar el formulario verás al instante
              los datos de transferencia inmediata por <strong>Bre-B</strong> (sin comisiones) y
              también los recibirás en tu correo.
            </p>
            <div className="rounded-2xl bg-tertiary-foreground p-4 flex flex-col gap-1">
              <span className="text-xs font-agrandir font-bold text-secondary uppercase">
                Selección actual
              </span>
              <span className="font-agrandir font-bold text-base text-tertiary">
                {selectedProduct.title}
              </span>
              <span className="font-canva-sans text-sm font-semibold text-secondary">
                {selectedProduct.priceFormatted} · {selectedProduct.formatLabel}
              </span>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-3 flex flex-col gap-4"
            aria-label="Formulario de solicitud de recursos Monopolombiano"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="recurso-nombre"
                  className="text-xs font-agrandir font-bold uppercase text-tertiary"
                >
                  Nombre completo
                </label>
                <input
                  id="recurso-nombre"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Camila Rodríguez"
                  disabled={status === "loading"}
                  className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-tertiary focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="recurso-correo"
                  className="text-xs font-agrandir font-bold uppercase text-tertiary"
                >
                  Correo electrónico
                </label>
                <input
                  id="recurso-correo"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  disabled={status === "loading"}
                  className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-tertiary focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="recurso-producto"
                  className="text-xs font-agrandir font-bold uppercase text-tertiary"
                >
                  Recurso o servicio
                </label>
                <select
                  id="recurso-producto"
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  disabled={status === "loading"}
                  className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-tertiary focus:outline-none focus:ring-2 focus:ring-secondary"
                >
                  {RECURSOS_CATALOG.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title} ({item.priceFormatted})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="recurso-pago"
                  className="text-xs font-agrandir font-bold uppercase text-tertiary"
                >
                  Medio de pago preferido
                </label>
                <select
                  id="recurso-pago"
                  value={paymentPreference}
                  onChange={(e) => setPaymentPreference(e.target.value)}
                  disabled={status === "loading"}
                  className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-tertiary focus:outline-none focus:ring-2 focus:ring-secondary"
                >
                  <option value="Transferencia Bre-B (inmediata)">
                    Transferencia Bre-B (inmediata, cualquier banco)
                  </option>
                  <option value="Bre-B desde Nequi / Daviplata">
                    Bre-B desde Nequi / Daviplata
                  </option>
                  <option value="Bre-B desde Bancolombia / Nu / Lulo / Davivienda">
                    Bre-B desde Bancolombia / Nu / Lulo / Davivienda
                  </option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="recurso-notas"
                className="text-xs font-agrandir font-bold uppercase text-tertiary"
              >
                Cuéntanos tu objetivo (opcional)
              </label>
              <textarea
                id="recurso-notas"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Quiero comparar leasing vs crédito hipotecario o organizar mis deudas..."
                disabled={status === "loading"}
                className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-tertiary focus:outline-none focus:ring-2 focus:ring-secondary"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={status === "loading"}
              className="w-full md:w-auto self-start rounded-xl px-8 py-6 font-agrandir font-bold cursor-pointer"
            >
              {status === "loading"
                ? "ENVIANDO SOLICITUD..."
                : `SOLICITAR ${selectedProduct.priceFormatted}`}
            </Button>

            {feedback && (
              <div
                role="status"
                className={`rounded-xl p-4 text-sm font-canva-sans ${
                  status === "success"
                    ? "bg-tertiary-foreground text-secondary border border-secondary/30 font-semibold"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {feedback}
              </div>
            )}

            {status === "success" && brebDetails && (
              <div className="rounded-2xl border-2 border-primary bg-primary/10 p-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
                    Datos para transferencia inmediata vía Bre-B
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyBrebKey(brebDetails.breb.key)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-agrandir font-bold text-background hover:opacity-90 cursor-pointer"
                  >
                    {copiedKey ? (
                      <>
                        <Check className="size-3.5" />
                        Llave copiada
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        Copiar llave Bre-B
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm font-canva-sans text-tertiary">
                  <p>
                    <strong>Llave Bre-B:</strong>{" "}
                    <span className="font-mono font-semibold">{brebDetails.breb.key}</span>
                  </p>
                  <p>
                    <strong>Banco:</strong> {brebDetails.breb.bank}
                  </p>
                  <p>
                    <strong>Titular:</strong> {brebDetails.breb.holder}
                  </p>
                  <p>
                    <strong>Valor a transferir:</strong> {brebDetails.priceFormatted}
                  </p>
                </div>

                <p className="text-xs font-canva-sans text-tertiary/85 leading-relaxed">
                  <strong>Último paso:</strong> realiza la transferencia por Bre-B y responde el
                  correo de confirmación que acabamos de enviar a{" "}
                  <strong>{brebDetails.submittedEmail}</strong> adjuntando el comprobante para
                  entregarte tu acceso o agendar tu sesión de inmediato.
                </p>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* Downsell gratuito: plantillas .CSV sin costo */}
      <section
        id="recursos-gratuitos"
        aria-labelledby="downsell-gratuito-titulo"
        className="rounded-3xl border-2 border-primary/50 bg-primary-foreground p-6 md:p-8 shadow-sm flex flex-col gap-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/30 px-3 py-1 text-xs font-agrandir font-bold uppercase text-secondary">
              <Download className="size-3.5" />
              ¿Prefieres probar gratis primero?
            </span>
            <h2
              id="downsell-gratuito-titulo"
              className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
            >
              Descarga nuestras 5 plantillas gratuitas (.CSV) para Excel y Sheets
            </h2>
            <p className="font-canva-sans text-sm text-tertiary/85">
              Si todavía no necesitas la versión PRO automatizada, elige una hoja base gratuita para
              Colombia y recíbela al instante ingresando tu correo.
            </p>
          </div>
          <Link
            href="/guias"
            className="inline-flex items-center gap-1.5 text-xs md:text-sm font-agrandir font-bold text-secondary hover:underline shrink-0"
          >
            Explorar guías y calculadoras
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3" role="radiogroup" aria-label="Plantillas gratuitas disponibles">
          {FREE_LEAD_MAGNET_OPTIONS.map((item) => {
            const active = item.slug === selectedFreeResource.slug;
            return (
              <button
                key={item.slug}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setFreeSlug(item.slug);
                  setFreeStatus("idle");
                  setFreeFeedback("");
                  trackEvent("recursos_free_template_select", {
                    file_slug: item.slug,
                  });
                }}
                className={`rounded-2xl p-4 text-left border-2 transition-all cursor-pointer flex flex-col gap-1.5 ${
                  active
                    ? "border-secondary bg-white shadow-md"
                    : "border-secondary/15 bg-white/75 hover:border-secondary/40"
                }`}
              >
                <span className="inline-flex self-start rounded-full bg-primary/25 px-2.5 py-0.5 text-[11px] font-agrandir font-bold text-secondary">
                  {item.badge}
                </span>
                <span className="font-agrandir font-bold text-sm text-tertiary leading-snug">
                  {item.title}
                </span>
                <span className="font-canva-sans text-xs text-tertiary/80 leading-relaxed">
                  {item.summary}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white border border-secondary/20 p-4 md:p-5 flex flex-col gap-3">
          <p className="font-canva-sans text-sm text-tertiary">
            <strong className="font-agrandir text-secondary">Seleccionada:</strong>{" "}
            {selectedFreeResource.title}
          </p>

          {freeStatus === "success" ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-primary-foreground border border-secondary/20 p-3.5">
              <p className="flex items-center gap-2 text-sm font-canva-sans font-semibold text-secondary">
                <CheckCircle2 className="size-4 shrink-0" />
                {freeFeedback}
              </p>
              <a
                href={`/api/files/${selectedFreeResource.slug}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-secondary px-4 py-2 text-xs font-agrandir font-bold text-white hover:bg-secondary/90 shrink-0"
              >
                <Download className="size-4" />
                Descargar archivo ahora
              </a>
            </div>
          ) : (
            <form
              onSubmit={handleFreeDownloadSubmit}
              className="flex flex-col sm:flex-row gap-3"
              aria-label="Formulario de descarga gratuita de plantillas Monopolombiano"
            >
              <label htmlFor="recursos-free-email" className="sr-only">
                Correo electrónico para descargar plantilla gratuita
              </label>
              <input
                id="recursos-free-email"
                type="email"
                required
                value={freeEmail}
                onChange={(e) => setFreeEmail(e.target.value)}
                placeholder="tu@correo.com para descargar gratis (.CSV)"
                disabled={freeStatus === "loading"}
                className="w-full sm:flex-1 rounded-xl border border-secondary/25 bg-background px-4 py-2.5 text-sm text-tertiary focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <Button
                type="submit"
                variant="primary"
                disabled={freeStatus === "loading"}
                className="rounded-xl px-6 py-2.5 font-agrandir font-bold cursor-pointer shrink-0"
              >
                <Download className="size-4 mr-1.5" />
                {freeStatus === "loading" ? "PREPARANDO..." : "DESCARGAR GRATIS (.CSV)"}
              </Button>
            </form>
          )}

          {freeStatus === "error" && (
            <p className="text-xs font-canva-sans font-medium text-red-700" role="alert">
              {freeFeedback}
            </p>
          )}
        </div>
      </section>

      {/* Preguntas frecuentes */}
      <section aria-labelledby="recursos-faq-titulo" className="flex flex-col gap-4">
        <h2
          id="recursos-faq-titulo"
          className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
        >
          Preguntas frecuentes
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {RECURSOS_FAQS.map((faq) => (
            <div key={faq.q} className="rounded-2xl bg-tertiary-foreground p-5 flex flex-col gap-2">
              <h3 className="font-agrandir font-bold text-base text-tertiary">{faq.q}</h3>
              <p className="font-canva-sans text-sm text-tertiary/85 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
