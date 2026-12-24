import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import SimpleVsOrdinaryTaxCalculator from "@/components/CommonComponents/SimpleVsOrdinaryTaxCalculator";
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
    "Simulador Régimen Simple (RST) vs. Régimen Ordinario en Colombia | Monopolombiano",
  description:
    "Compara el impuesto anual, ICA consolidado, retenciones en la fuente, anticipos bimestrales y descuentos (pensión empleador y 0,5% pagos electrónicos o GMF) entre Régimen Simple y Régimen Ordinario en Colombia.",
  keywords: [
    "regimen simple de tributacion vs ordinario colombia",
    "calculadora regimen simple colombia",
    "tarifas rst dian 2026",
    "simulador regimen simple persona natural y sas",
    "descuento pagos electronicos regimen simple",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Simulador Régimen Simple (RST) vs. Régimen Ordinario en Colombia | Monopolombiano",
    description:
      "Descubre si te conviene pasarte al Régimen Simple de Tributación o quedarte en el Ordinario según tus costos, PILA, retenciones y actividad en Colombia.",
    url: "https://monopolombiano.com/calculadoras/regimen-simple-vs-ordinario-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador Régimen Simple vs Régimen Ordinario en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/regimen-simple-vs-ordinario-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Régimen Simple (RST) vs. Ordinario Colombia",
    description:
      "Simula impuesto anual, anticipos bimestrales y flujo de caja sin retención en la fuente en Colombia.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Por qué la estructura de costos define si conviene el RST o el Ordinario?",
    description:
      "El Régimen Simple cobra una tarifa consolidada baja sobre los ingresos brutos (1,2% a 14,5%), sin permitir restar costos ni gastos en la base. En cambio, el Régimen Ordinario grava la utilidad neta después de costos procedentes o renta exenta del 25%: si tienes márgenes altos y pocos costos soportados, el RST suele ahorrar millones; si operas con márgenes ajustados y altos costos con factura electrónica, el Ordinario suele ganar.",
  },
  {
    title: "Descuentos tributarios del RST: pensión empleador y 0,5% o 4x1000",
    description:
      "Quienes pertenecen al Régimen Simple pueden descontar del componente nacional el 100% de los aportes a pensión a cargo del empleador por trabajadores contratados (Art. 903 ET), y además elegir entre descontar el 0,5% de los ingresos recibidos por medios electrónicos o el GMF (4x1000) certificado del año (Art. 912 ET).",
  },
  {
    title: "Adiós a la retención en la fuente mensual (mejor flujo de caja)",
    description:
      "Quienes tributan en el RST no están sujetos a retención en la fuente a título de renta ni ICA cuando facturan (Art. 911 ET). En lugar de perder hasta el 10% o 11% de cada factura en retenciones, pagas anticipos bimestrales calculados y puedes poner ese flujo disponible en una cuenta remunerada EA.",
  },
  {
    title: "Tope de 100.000 UVT y profesiones liberales (Sentencia C-540/2023)",
    description:
      "El tope general para permanecer en el Régimen Simple es de 100.000 UVT de ingresos brutos anuales. Para servicios profesionales y consultoría aplican las tarifas de 5,9% a 14,5% restablecidas por la Corte Constitucional en Sentencia C-540 de 2023.",
  },
  { title: "", description: "" },
];

async function fetchProfitabilitySafe(): Promise<Partial<ProfitabilityRatesMap> | null> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return null;
  try {
    return await client.fetch<Partial<ProfitabilityRatesMap>>(
      profitabilityQuery,
      {},
      { next: { tags: ["profitability", "global-data"] } },
    );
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
    "regimen-simple-vs-ordinario-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["regimen-simple-vs-ordinario-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador Régimen Simple (RST) vs. Régimen Ordinario en Colombia",
          description:
            "Compara impuesto de renta, ICA consolidado, anticipos bimestrales y descuentos del RST frente al Régimen Ordinario en Colombia.",
          slug: "regimen-simple-vs-ordinario-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            SIMULADOR{" "}
            <span className="text-primary">RÉGIMEN SIMPLE (RST)</span> VS.
            RÉGIMEN ORDINARIO EN COLOMBIA
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Compara cuánto pagarías en impuestos como{" "}
            <Link
              href="/calculadoras/tarifa-freelance-independientes"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              independiente / consultor
            </Link>{" "}
            o sociedad SAS entre el Régimen Simple y el Ordinario, revisando
            tus{" "}
            <Link
              href="/calculadoras/topes-declarar-renta"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              topes DIAN en UVT
            </Link>
            , anticipos bimestrales y flujo libre en{" "}
            <Link
              href="/calculadoras/calculadora-de-rentabilidad"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              cuentas remuneradas EA
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <SimpleVsOrdinaryTaxCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="regimen-simple" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="regimen-simple-vs-ordinario-colombia"
        guides={guides}
      />
    </div>
  );
}
