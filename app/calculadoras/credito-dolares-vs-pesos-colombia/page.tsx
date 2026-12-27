import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import Tag from "@/components/CommonComponents/Tag";
import UsdVsCopCreditCalculator from "@/components/CommonComponents/UsdVsCopCreditCalculator";
import { CALCULATOR_FAQS } from "@/lib/calculatorFaqs";
import {
  fetchBlogsPreviewSafe,
  resolveCalculatorGuides,
} from "@/lib/calculatorGuides";
import { DEFAULT_ETF_TRM_COP } from "@/lib/etfInvestmentHelpers";
import type { Dolar } from "@/lib/interface";
import type { ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import { dolarQuery, profitabilityQuery } from "@/lib/queries";
import { client } from "@/lib/sanity";
import { buildCalculatorJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title:
    "Simulador de Crédito y Leasing en Dólares (USD) vs. Pesos (COP) en Colombia | Monopolombiano",
  description:
    "Compara si conviene endeudarse en dólares (tasa baja + riesgo TRM) o en pesos a tasa fija EA en Colombia, incluyendo spread cambiario, 4x1000, punto de equilibrio de devaluación y prueba de estrés.",
  keywords: [
    "simulador credito en dolares vs pesos colombia",
    "leasing en dolares o pesos colombia",
    "riesgo cambiario trm credito empresarial colombia",
    "punto de equilibrio devaluacion credito usd cop",
    "tasa fija pesos vs dolares colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Simulador Crédito y Leasing en Dólares (USD) vs. Pesos (COP) | Monopolombiano",
    description:
      "Mide tasa efectiva implícita en COP, devaluación anual de equilibrio y escenario de estrés cambiario antes de tomar deuda en dólares.",
    url: "https://monopolombiano.com/calculadoras/credito-dolares-vs-pesos-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador Crédito en Dólares vs Pesos en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/credito-dolares-vs-pesos-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Crédito y Leasing en Dólares (USD) vs. Pesos (COP) en Colombia",
    description:
      "Calcula cuándo una tasa baja en USD sale más cara que una fija en COP por la devaluación de la TRM.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Por qué una tasa del 8% EA en dólares puede costar más que 16% EA en pesos?",
    description:
      "En un crédito en dólares asumes dos costos al mismo tiempo: el interés en USD y la variación del tipo de cambio (TRM). Si el peso se devalúa 7% al año y pagas 0,8% de spread al comprar divisas cada mes, el costo efectivo implícito en pesos se acerca o supera al 16%–17% EA.",
  },
  {
    title: "¿Quién debería considerar endeudarse en dólares en Colombia?",
    description:
      "Principalmente empresas exportadoras, freelancers o personas cuyos ingresos principales están indexados al dólar (cobertura natural). Si todos tus ingresos están en pesos colombianos, un choque cambiario del +15% o +20% dispara tanto la cuota mensual como el saldo pendiente convertido a COP.",
  },
  {
    title: "Qué es el punto de equilibrio de devaluación anual",
    description:
      "Es el porcentaje anual promedio que tendría que subir el dólar frente al peso colombiano durante el plazo del crédito para que el total pagado en USD iguale exactamente el total pagado en el crédito fijo en COP.",
  },
  {
    title: "Opciones para mitigar el riesgo cambiario (Forwards y reserva EA)",
    description:
      "Si una empresa sin ingresos en USD toma deuda en dólares, puede contratar un forward de cobertura cambiaria o construir una reserva líquida en cuenta remunerada EA con la diferencia de flujo de caja inicial.",
  },
  { title: "", description: "" },
];

async function fetchMarketDataSafe(): Promise<{
  profitability: Partial<ProfitabilityRatesMap> | null;
  trmCop: number;
}> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    return { profitability: null, trmCop: DEFAULT_ETF_TRM_COP };
  }
  try {
    const [profitability, dolar] = await Promise.all([
      client.fetch<Partial<ProfitabilityRatesMap>>(
        profitabilityQuery,
        {},
        { next: { tags: ["profitability", "global-data"] } },
      ),
      client.fetch<Dolar | null>(
        dolarQuery,
        {},
        { next: { tags: ["global-data"] } },
      ),
    ]);
    const trmCop =
      dolar?.valor && Number.isFinite(dolar.valor) && dolar.valor > 500
        ? dolar.valor
        : DEFAULT_ETF_TRM_COP;
    return { profitability: profitability ?? null, trmCop };
  } catch {
    return { profitability: null, trmCop: DEFAULT_ETF_TRM_COP };
  }
}

export default async function CreditoDolaresVsPesosPage() {
  const [{ profitability, trmCop }, blogs] = await Promise.all([
    fetchMarketDataSafe(),
    fetchBlogsPreviewSafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "credito-dolares-vs-pesos-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["credito-dolares-vs-pesos-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador de Crédito y Leasing en Dólares (USD) vs. Pesos (COP) en Colombia",
          description:
            "Compara costo total, tasa efectiva implícita en COP, punto de equilibrio de devaluación y prueba de estrés cambiario entre financiación en USD y COP.",
          slug: "credito-dolares-vs-pesos-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CRÉDITO EN{" "}
            <span className="text-primary">DÓLARES (USD) VS. PESOS (COP)</span>{" "}
            EN COLOMBIA
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Mide el riesgo cambiario real de tomar deuda o leasing en dólares
            frente a una tasa fija en pesos y complementa con el{" "}
            <Link
              href="/calculadoras/conversor-dolares"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              conversor TRM en vivo
            </Link>{" "}
            y la calculadora de{" "}
            <Link
              href="/calculadoras/compra-de-cartera-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              compra de cartera
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <UsdVsCopCreditCalculator
          profitability={profitability}
          initialTrmCop={trmCop}
        />

        <CalculatorResultCta calculatorId="credito-usd-vs-cop" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>

      <CalculatorRelatedGuides
        calculatorSlug="credito-dolares-vs-pesos-colombia"
        guides={guides}
      />
    </div>
  );
}
