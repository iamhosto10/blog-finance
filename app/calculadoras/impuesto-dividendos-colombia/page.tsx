import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import DividendTaxCalculator from "@/components/CommonComponents/DividendTaxCalculator";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import Tag from "@/components/CommonComponents/Tag";
import { CALCULATOR_FAQS } from "@/lib/calculatorFaqs";
import {
  fetchBlogsPreviewSafe,
  resolveCalculatorGuides,
} from "@/lib/calculatorGuides";
import type { ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import { profitabilityQuery } from "@/lib/queries";
import { client } from "@/lib/sanity";
import { buildCalculatorJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title:
    "Calculadora de Impuesto y Retención por Dividendos en Colombia (Ley 2277) | Monopolombiano",
  description:
    "Calcula la retención en la fuente del 15% sobre el exceso de 1.090 UVT, el impuesto definitivo en renta (tabla Art. 241 ET menos descuento del 19% Art. 254-1), dividendos gravados (35%) y dividendos del exterior.",
  keywords: [
    "calculadora impuesto dividendos colombia ley 2277",
    "retencion en la fuente dividendos 1090 uvt 15 por ciento",
    "descuento tributario 19 por ciento dividendos art 254-1",
    "dividendos gravados y no gravados colombia sas",
    "impuesto dividendos exterior colombia dian",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Impuesto y Retención por Dividendos en Colombia | Monopolombiano",
    description:
      "Proyecta retención al pago, descuento tributario del 19% (Art. 254-1 ET) y dividendo neto en bolsillo para socios SAS e inversionistas.",
    url: "https://monopolombiano.com/calculadoras/impuesto-dividendos-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Impuesto y Retención por Dividendos en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/impuesto-dividendos-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Impuesto y Retención por Dividendos en Colombia (Ley 2277)",
    description:
      "Calcula retención del 15% (>1.090 UVT), tabla Art. 241 ET y descuento del 19% en tu declaración de renta.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Cómo funciona el impuesto a los dividendos con la Ley 2277 de 2022?",
    description:
      "Para personas naturales residentes, los dividendos no gravados (utilidades que ya pagaron impuesto de renta en la sociedad) se suman a la renta líquida cedular general y tributan según la tabla progresiva del Art. 241 ET (0% a 39%), con un descuento tributario del 19% sobre la porción que exceda 1.090 UVT (Art. 254-1 ET).",
  },
  {
    title: "Retención en la fuente al momento del pago (15% > 1.090 UVT)",
    description:
      "Al decretar y pagar dividendos no gravados a una persona natural residente, la sociedad practica retención del 0% sobre las primeras 1.090 UVT y del 15% sobre el exceso. Esta retención actúa como anticipo frente al impuesto definitivo en tu declaración de renta.",
  },
  {
    title: "Diferencia entre dividendos NO gravados y dividendos GRAVADOS",
    description:
      "Si la utilidad no pagó impuesto en cabeza de la empresa (Art. 49 parágrafo 2 ET), primero se descuenta la tarifa corporativa del 35% (Art. 240 ET) y sobre el 65% restante se aplica la regla de dividendos no gravados.",
  },
  {
    title: "¿Cómo planean los socios SAS entre salario, honorarios y dividendos?",
    description:
      "Cuando tienes otros ingresos en tu renta personal que te ubican en tarifas marginales del 28% al 39%, retirar utilidades como dividendo puede superar el 20% adicional sobre la renta corporativa del 35%. Contrastar salario, Régimen Simple (RST) y dividendos ayuda a optimizar tu flujo neto.",
  },
  { title: "", description: "" },
];

async function fetchProfitabilitySafe(): Promise<Partial<ProfitabilityRatesMap> | null> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return null;
  try {
    return await client.fetch<Partial<ProfitabilityRatesMap>>(
      profitabilityQuery,
      {},
      { next: { tags: ["profitability"] } },
    );
  } catch {
    return null;
  }
}

export default async function ImpuestoDividendosColombiaPage() {
  const [profitability, blogs] = await Promise.all([
    fetchProfitabilitySafe(),
    fetchBlogsPreviewSafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "impuesto-dividendos-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["impuesto-dividendos-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Impuesto y Retención por Dividendos en Colombia (Ley 2277)",
          description:
            "Calcula la retención del 15% (>1.090 UVT), impuesto marginal Art. 241 ET, descuento del 19% Art. 254-1 ET y neto en bolsillo para dividendos nacionales o del exterior.",
          slug: "impuesto-dividendos-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            IMPUESTO Y{" "}
            <span className="text-primary">RETENCIÓN POR DIVIDENDOS</span> EN
            COLOMBIA
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Simula el impacto real de la Ley 2277 en tus dividendos de SAS,
            acciones BVC o ETFs del exterior y compáralo con el{" "}
            <Link
              href="/calculadoras/regimen-simple-vs-ordinario-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              Régimen Simple (RST)
            </Link>{" "}
            y los{" "}
            <Link
              href="/calculadoras/topes-declarar-renta"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              topes para declarar renta
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <DividendTaxCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="impuesto-dividendos" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>

      <CalculatorRelatedGuides
        calculatorSlug="impuesto-dividendos-colombia"
        guides={guides}
      />
    </div>
  );
}
