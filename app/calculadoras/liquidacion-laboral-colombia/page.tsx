import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import LaborLiquidationCalculator from "@/components/CommonComponents/LaborLiquidationCalculator";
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
    "Calculadora de Liquidación Laboral Colombia 2026 (Renuncia y Despido Art. 64) | Monopolombiano",
  description:
    "Calcula gratis tu liquidación laboral en Colombia (2026): salario pendiente, prima proporcional, cesantías, intereses del 12%, vacaciones e indemnización por despido sin justa causa (Art. 64 CST).",
  keywords: [
    "calculadora liquidacion laboral colombia",
    "liquidacion por despido sin justa causa colombia",
    "como calcular liquidacion laboral 2026",
    "indemnizacion art 64 cst colombia",
    "liquidacion por renuncia voluntaria",
    "vacaciones prima y cesantias en liquidacion",
    "smmlv 2026 liquidacion",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Liquidación Laboral Colombia 2026 | Monopolombiano",
    description:
      "Estima en segundos tu liquidación completa por despido sin justa causa, renuncia o mutuo acuerdo según el Código Sustantivo del Trabajo.",
    url: "https://monopolombiano.com/calculadoras/liquidacion-laboral-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Liquidación Laboral en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/liquidacion-laboral-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora de Liquidación Laboral Colombia 2026",
    description:
      "Liquida prestaciones pendientes, vacaciones e indemnización Art. 64 CST al instante.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "Indemnización Art. 64 CST (< 10 SMMLV vs. >= 10 SMMLV)",
    description:
      "En contrato indefinido sin justa causa, si ganas menos de 10 SMMLV ($17.509.050 COP en 2026) recibes 30 días por el primer año y 20 días por cada año adicional proporcional. Si ganas 10 SMMLV o más, recibes 20 días el primer año y 15 días por cada año adicional.",
  },
  {
    title: "Vacaciones se liquidan SIN auxilio de transporte",
    description:
      "A diferencia de la prima y las cesantías, las vacaciones compensadas en dinero al terminar el contrato se calculan exclusivamente sobre tu salario ordinario: (Salario × días pendientes) ÷ 720.",
  },
  {
    title: "Renuncia voluntaria también tiene liquidación",
    description:
      "Aunque no hay indemnización por despido, al renunciar te deben pagar los días trabajados pendientes, prima proporcional del semestre, cesantías no consignadas del año, intereses del 12% y vacaciones pendientes.",
  },
  {
    title: "Retención en la fuente en indemnizaciones (Art. 401-3 ET)",
    description:
      "Si tu ingreso mensual supera 204 UVT ($10.684.296 COP en 2026), la indemnización por despido puede estar sujeta a retención del 20% (ajustable luego en tu declaración de renta).",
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
  const guides = resolveCalculatorGuides("liquidacion-laboral-colombia", blogs);
  const faqs = CALCULATOR_FAQS["liquidacion-laboral-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Liquidación Laboral e Indemnización en Colombia",
          description:
            "Calcula salario pendiente, prima proporcional, cesantías, intereses del 12%, vacaciones e indemnización Art. 64 CST por despido, renuncia o mutuo acuerdo en Colombia.",
          slug: "liquidacion-laboral-colombia",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">LIQUIDACIÓN LABORAL</span> EN
            COLOMBIA
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Estima gratis tu <strong>liquidación por renuncia o despido</strong>{" "}
            en Colombia (2026): prima, cesantías, intereses, vacaciones e{" "}
            <strong>indemnización Art. 64 CST</strong>, y proyecta cuántos meses
            de colchón financiero te cubre en una cuenta remunerada.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <LaborLiquidationCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="liquidacion-laboral" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="liquidacion-laboral-colombia"
        guides={guides}
      />
    </div>
  );
}
