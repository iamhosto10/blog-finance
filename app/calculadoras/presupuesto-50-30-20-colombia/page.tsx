import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import Budget503020Calculator from "@/components/CommonComponents/Budget503020Calculator";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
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
    "Calculadora Presupuesto Quincenal 50/30/20 Colombia 2026 | Monopolombiano",
  description:
    "Organiza tu sueldo quincenal o mensual en Colombia con la regla 50/30/20 (o 60/20/20 y 50/20/30), detecta fugas de gasto, controla el tope 4x1000 (350 UVT) y reparte en cajitas remuneradas.",
  keywords: [
    "calculadora presupuesto 50 30 20 colombia",
    "presupuesto quincenal colombia",
    "como dividir sueldo quincenal en colombia",
    "regla 50 30 20 finanzas personales",
    "reparto cajitas cuenta remunerada",
    "plantilla presupuesto mensual colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora Presupuesto Quincenal 50/30/20 Colombia | Monopolombiano",
    description:
      "Distribuye tu salario quincenal o mensual en necesidades, estilo de vida y ahorro/deudas con proyección en cuentas remuneradas EA de Colombia.",
    url: "https://monopolombiano.com/calculadoras/presupuesto-50-30-20-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Presupuesto Quincenal 50/30/20 Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/presupuesto-50-30-20-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora Presupuesto Quincenal 50/30/20 Colombia",
    description:
      "Calcula tu reparto quincenal en cajitas, fondo de emergencia y abono extra a deudas.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Cómo aplicar el 50/30/20 cuando te pagan por quincena?",
    description:
      "Divide las metas en dos transferencias iguales el día 15 y el día 30: apenas recibas la quincena aparta primero tu 20% (o 30%) hacia tus cajitas de ahorro y abono a deudas, antes de gastar en ocio o suscripciones.",
  },
  {
    title: "¿Qué hacer si tu arriendo y fijos superan el 50%?",
    description:
      "En ciudades como Bogotá, Medellín o Cali es común que los gastos esenciales lleguen al 55%–60%. En ese caso activa el modo 60/20/20 para proteger tu 20% de ahorro reduciendo temporalmente el bloque de estilo de vida.",
  },
  {
    title: "Cuidado con el 4x1000 (350 UVT = $18.330.900 en 2026)",
    description:
      "Aunque tus movimientos mensuales no superen 350 UVT en tu cuenta marcada como exenta, mover plata entre cuentas de distintos bancos no exentos cobra 0,4%. Usa transferencias internas a cajitas del mismo banco para ahorrar sin comisión.",
  },
  {
    title: "¿Ahorro primero o pago de deudas primero?",
    description:
      "Si tienes tarjetas de crédito o créditos por encima del 15% EA, construye primero un mini colchón líquido de 1 mes y destina la mayor parte del bloque del 20% a abonar extra con método Avalancha (mayor tasa EA primero).",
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
    "presupuesto-50-30-20-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["presupuesto-50-30-20-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Presupuesto Quincenal 50/30/20 en Colombia",
          description:
            "Distribuye tu ingreso neto quincenal o mensual en Colombia entre necesidades, estilo de vida, ahorro en cajitas EA y abono extra a deudas.",
          slug: "presupuesto-50-30-20-colombia",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">PRESUPUESTO 50/30/20</span> QUINCENAL
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Organiza tu sueldo quincenal o mensual en Colombia (2026), detecta
            en qué categoría te estás pasando y automatiza tus{" "}
            <strong>cajitas de ahorro e inversión</strong>.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <Budget503020Calculator profitability={profitability} />

        <CalculatorResultCta calculatorId="presupuesto-50-30-20" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="presupuesto-50-30-20-colombia"
        guides={guides}
      />
    </div>
  );
}
