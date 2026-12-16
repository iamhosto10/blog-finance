import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import CesantiasWithdrawalSimulator from "@/components/CommonComponents/CesantiasWithdrawalSimulator";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import PrimaCesantiasCalculator from "@/components/CommonComponents/PrimaCesantiasCalculator";
import Tag from "@/components/CommonComponents/Tag";
import { CALCULATOR_FAQS } from "@/lib/calculatorFaqs";
import {
  fetchBlogsPreviewSafe,
  resolveCalculatorGuides,
} from "@/lib/calculatorGuides";
import { buildCalculatorJsonLd } from "@/lib/structuredData";
import type { ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import { profitabilityQuery } from "@/lib/queries";
import { client } from "@/lib/sanity";

export const metadata: Metadata = {
  title:
    "Calculadora de Prima de Servicios y Cesantías 2026 en Colombia | Monopolombiano",
  description:
    "Calcula gratis tu prima de junio o diciembre, cesantías e intereses a las cesantías del 12% en Colombia (2026) incluyendo auxilio de transporte ($249.095 COP) y estima cuánto rinde tu prima en una cuenta remunerada.",
  keywords: [
    "calculadora de prima",
    "como calcular la prima",
    "calculadora de prima diciembre 2026",
    "calculadora de cesantias",
    "intereses a las cesantias",
    "auxilio de transporte 2026",
    "smmlv 2026 colombia",
    "prestaciones sociales colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "Calculadora de Prima de Servicios y Cesantías 2026 | Monopolombiano",
    description:
      "Liquida en segundos tu prima de servicios, cesantías e intereses del 12% según las reglas laborales de Colombia y descubre dónde hacer rendir tu efectivo.",
    url: "https://monopolombiano.com/calculadoras/calculadora-de-prima-y-cesantias",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Prima de Servicios y Cesantías en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/calculadora-de-prima-y-cesantias",
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora de Prima y Cesantías 2026 en Colombia",
    description:
      "Calcula prima de servicios, cesantías e intereses del 12% en Colombia con SMMLV y auxilio de transporte 2026.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "Prima de Servicios (junio y diciembre)",
    description:
      "Equivale a 15 días de salario por semestre trabajado: (Salario base + auxilio de transporte si aplica) × días del semestre ÷ 360. Se paga a más tardar el 30 de junio y el 20 de diciembre.",
  },
  {
    title: "Cesantías (fondo antes del 14 de febrero)",
    description:
      "Corresponde a un mes de salario base por cada año trabajado (o proporcional a los días laborados) y se consigna directamente en tu fondo de cesantías.",
  },
  {
    title: "Intereses a las Cesantías (12% anual)",
    description:
      "Equivale al 12% anual proporcional sobre el saldo acumulado de cesantías del año y se paga directamente al trabajador a más tardar el 31 de enero.",
  },
  {
    title: "Auxilio de Transporte 2026",
    description:
      "En 2026 el SMMLV es $1.750.905 COP y el auxilio de transporte es $249.095 COP para quienes ganan hasta 2 SMMLV ($3.501.810 COP). Por ley, el auxilio se suma a la base de prima y cesantías.",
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
  const guides = resolveCalculatorGuides("calculadora-de-prima-y-cesantias", blogs);
  const faqs = CALCULATOR_FAQS["calculadora-de-prima-y-cesantias"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Prima de Servicios y Cesantías en Colombia",
          description:
            "Liquida gratis tu prima de junio o diciembre, cesantías e intereses a las cesantías del 12% con las reglas laborales vigentes en Colombia.",
          slug: "calculadora-de-prima-y-cesantias",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE <span className="text-primary">PRIMA Y CESANTÍAS</span> EN COLOMBIA
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Calcula en segundos cuánto recibirás de{" "}
            <strong>prima de servicios</strong> (junio o diciembre), cuánto
            consignarán a tu fondo de <strong>cesantías</strong> y cuánto te
            pagarán de <strong>intereses a las cesantías (12%)</strong> según
            el Código Sustantivo del Trabajo.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <PrimaCesantiasCalculator />

        <CesantiasWithdrawalSimulator profitability={profitability} />

        <CalculatorResultCta calculatorId="prima-cesantias" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="calculadora-de-prima-y-cesantias"
        guides={guides}
      />
    </div>
  );
}
