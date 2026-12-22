import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import MortgageExtraPaymentCalculator from "@/components/CommonComponents/MortgageExtraPaymentCalculator";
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
    "Calculadora de Abonos Extra a Hipoteca y Leasing Colombia (Pesos y UVR) | Monopolombiano",
  description:
    "Calcula cuánto ahorras en intereses, seguros y años al hacer abonos extraordinarios mensuales o con prima/cesantías a tu crédito hipotecario o leasing en Pesos o UVR: reducir plazo vs. cuota y comparativa frente a cuenta EA.",
  keywords: [
    "calculadora abonos extra hipoteca colombia",
    "abono a capital credito hipotecario reducir plazo o cuota",
    "abonos extraordinarios uvr vs pesos colombia",
    "abonar prima y cesantias a hipoteca",
    "leasing habitacional abono a capital colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Abonos Extra a Hipoteca y Leasing en Colombia | Monopolombiano",
    description:
      "Simula reducción de plazo vs. reducción de cuota en Pesos o UVR, ahorro en seguros y comparativa contra cuentas remuneradas EA.",
    url: "https://monopolombiano.com/calculadoras/abonos-extra-hipoteca-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Abonos Extra a Hipoteca y Leasing en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/abonos-extra-hipoteca-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abonos Extra a Hipoteca y Leasing Colombia (Pesos y UVR)",
    description:
      "Compara reducir plazo vs. cuota en créditos de vivienda en Pesos y UVR frente a invertir en cuenta EA.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "Reducir plazo siempre ahorra más intereses y seguros que bajar la cuota",
    description:
      "Cuando abonas a capital con reducción de plazo en Colombia mantienes tu cuota mensual pero acortas el crédito meses o años completos, eliminando intereses futuros y los seguros mensuales de vida e incendio de los meses cancelados.",
  },
  {
    title: "Cómo funcionan los abonos extra en créditos en UVR",
    description:
      "En créditos en UVR el saldo sube cada mes al ritmo de la inflación (IPC). Abonar capital extraordinario temprano reduce las unidades UVR pendientes antes de que sigan reajustándose con la inflación acumulada.",
  },
  {
    title: "Sin penalidad por prepago en vivienda (Ley 546 de 1999)",
    description:
      "En Colombia puedes hacer abonos extraordinarios totales o parciales a tu crédito hipotecario en cualquier momento sin sanciones por prepago. Al entregar el abono en el banco debes especificar por escrito si eliges reducción de plazo o de cuota.",
  },
  {
    title: "¿Abonar a la hipoteca o invertir en cuenta remunerada / CDT?",
    description:
      "Abonar a una deuda del 11,5% EA equivale a obtener un retorno del 11,5% libre de impuestos y de riesgo. Solo conviene invertir primero si tu crédito tiene una tasa subsidiada (FRECH / Mi Casa Ya) inferior al rendimiento neto tras retención del 7% de tu cuenta o CDT.",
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
  const guides = resolveCalculatorGuides("abonos-extra-hipoteca-colombia", blogs);
  const faqs = CALCULATOR_FAQS["abonos-extra-hipoteca-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Abonos Extra a Hipoteca y Leasing en Colombia",
          description:
            "Simula abonos extraordinarios mensuales y con prima/cesantías en créditos de vivienda en Pesos y UVR comparando reducción de plazo vs. cuota y cuentas EA.",
          slug: "abonos-extra-hipoteca-colombia",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">ABONOS EXTRA A HIPOTECA</span> Y
            LEASING
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Mide cuánto ahorras en <strong>intereses, años y seguros</strong>{" "}
            abonando a capital en Pesos o UVR frente a invertir en cuenta EA.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <MortgageExtraPaymentCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="abonos-extra-hipoteca" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="abonos-extra-hipoteca-colombia"
        guides={guides}
      />
    </div>
  );
}
