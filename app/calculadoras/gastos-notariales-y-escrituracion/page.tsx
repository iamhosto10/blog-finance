import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import NotarialHousingCalculator from "@/components/CommonComponents/NotarialHousingCalculator";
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
    "Calculadora de Gastos Notariales, Escrituración y Vivienda VIS/No VIS Colombia 2026 | Monopolombiano",
  description:
    "Calcula gratis los gastos notariales, boleta fiscal (beneficencia), registro ORIP, avalúo, estudio de títulos y cuota inicial neta con subsidio o cesantías al comprar vivienda en Colombia.",
  keywords: [
    "calculadora gastos notariales colombia",
    "cuanto cuesta escriturar una casa en colombia",
    "gastos de escrituracion vivienda vis y no vis",
    "boleta fiscal y registro orip colombia",
    "cuota inicial vivienda subsidio caja compensacion",
    "gastos de cierre credito hipotecario leasing",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Gastos Notariales y Escrituración Colombia 2026 | Monopolombiano",
    description:
      "Estima notaría, beneficencia, registro, avalúo y efectivo total requerido antes de firmar promesa de compraventa VIS o No VIS en Colombia.",
    url: "https://monopolombiano.com/calculadoras/gastos-notariales-y-escrituracion",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Gastos Notariales y Escrituración en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/gastos-notariales-y-escrituracion",
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora de Gastos Notariales y Escrituración Colombia 2026",
    description:
      "Calcula notaría, boleta fiscal, registro y cuota inicial neta antes de comprar vivienda en Colombia.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Cuánto cuestan los gastos de escrituración en Colombia?",
    description:
      "Por regla práctica, debes reservar entre el 2% y el 3,5% del valor del inmueble si compras vivienda No VIS con crédito hipotecario (sumando notaría de compraventa e hipoteca, beneficencia departamental, registro ORIP, avalúo y estudio de títulos), y entre 1,4% y 2,2% en vivienda VIS con tarifas reducidas.",
  },
  {
    title: "¿Cómo se reparten los gastos entre comprador y vendedor?",
    description:
      "En Colombia la costumbre estándar es dividir 50/50 los derechos notariales de compraventa. El vendedor asume el 1% de retención en la fuente si es persona natural en inmueble usado, mientras el comprador asume el 100% de la constitución de hipoteca, boleta fiscal, registro ORIP, avalúo y estudio de títulos.",
  },
  {
    title: "Topes VIS 2026 y subsidios de Caja de Compensación",
    description:
      "Con SMMLV 2026 de $1.750.905 COP, el tope VIS general es 135 SMMLV ($236.372.175) y 150 SMMLV ($262.635.750) en aglomeraciones urbanas. Quienes ganan hasta 2 SMMLV pueden postular a 30 SMMLV ($52.527.150) y entre 2 y 4 SMMLV a 20 SMMLV ($35.018.100) en su Caja de Compensación.",
  },
  {
    title: "Diferencia de cierre entre hipoteca y leasing habitacional",
    description:
      "El leasing habitacional permite financiar hasta el 80% u 85% (menor cuota inicial que el 70% de un crédito tradicional) y no constituye hipoteca a nombre tuyo al inicio, pero recuerda reservar los gastos de transferencia cuando ejerzas la opción de compra al finalizar el contrato.",
  },
  { title: "", description: "" },
];

async function fetchProfitabilitySafe(): Promise<Partial<ProfitabilityRatesMap> | null> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return null;
  try {
    const data = await client.fetch<Partial<ProfitabilityRatesMap>>(
      profitabilityQuery,
      {},
      { next: { tags: ["profitability", "global-data"] } },
    );
    return data ?? null;
  } catch {
    return null;
  }
}

export default async function Page() {
  const [blogs, profitability] = await Promise.all([
    fetchBlogsPreviewSafe(),
    fetchProfitabilitySafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "gastos-notariales-y-escrituracion",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["gastos-notariales-y-escrituracion"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Gastos Notariales, Escrituración y Vivienda VIS/No VIS en Colombia",
          description:
            "Calcula derechos notariales, boleta fiscal (beneficencia), registro ORIP, avalúo, estudio de títulos y efectivo total de cierre al comprar vivienda en Colombia.",
          slug: "gastos-notariales-y-escrituracion",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">GASTOS NOTARIALES</span> Y
            ESCRITURACIÓN
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Estima los costos reales de cierre para comprar{" "}
            <strong>vivienda VIS o No VIS en Colombia (2026)</strong>: notaría,
            beneficencia, registro, avalúo y cuánto te falta tras restar{" "}
            <strong>subsidio y cesantías</strong>.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <NotarialHousingCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="gastos-notariales" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="gastos-notariales-y-escrituracion"
        guides={guides}
      />
    </div>
  );
}
