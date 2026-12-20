import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import FpvAfcEtfCalculator from "@/components/CommonComponents/FpvAfcEtfCalculator";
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
    "Calculadora FPV vs. Cuenta AFC vs. ETF Directo en Colombia (Ley 2277) | Monopolombiano",
  description:
    "Compara aportar a Fondo de Pensión Voluntaria (FPV), Cuenta AFC para vivienda o invertir directo en ETFs/MGC en Colombia: retención Art. 383 ET, tope 40% / 1.340 UVT, comisiones y retención contingente.",
  keywords: [
    "calculadora fpv vs afc vs etf colombia",
    "pension voluntaria vs cuenta afc colombia",
    "beneficio tributario fpv ley 2277 1340 uvt",
    "afc vivienda vs invertir en etf",
    "retencion contingente fpv 10 anos",
    "comisiones pension voluntaria vs etf",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora FPV vs. Cuenta AFC vs. ETF Directo en Colombia | Monopolombiano",
    description:
      "Evalúa si el ahorro en retención en la fuente de FPV y AFC compensa las comisiones frente a un ETF directo bajo la Ley 2277.",
    url: "https://monopolombiano.com/calculadoras/fpv-vs-afc-vs-etf-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora FPV vs. Cuenta AFC vs. ETF Directo en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/fpv-vs-afc-vs-etf-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "FPV vs. Cuenta AFC vs. ETF Directo en Colombia (Ley 2277)",
    description:
      "Simula ahorro en retención Art. 383, tope de 1.340 UVT y efecto de comisiones compuestas en Colombia.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "El tope global de Ley 2277 (40% y 1.340 UVT anuales) sí limita el FPV/AFC",
    description:
      "Aunque el Art. 126-1 y 126-4 permiten aportar hasta el 30% del ingreso laboral, la Ley 2277 limita la suma de todas tus rentas exentas y deducciones (incluido el 25% exento hasta 790 UVT) al 40% del ingreso neto o 1.340 UVT al año. Si ya llenas ese cupo, el aporte extra no reduce retención.",
  },
  {
    title: "Por qué la comisión anual del FPV puede comerse el beneficio tributario",
    description:
      "Muchos portafolios en Fondos de Pensión Voluntaria en Colombia cobran entre 1,5% y 2,5% anual de administración, frente a 0,07%–0,30% en un ETF indexado. En horizontes de 12 a 20 años, esa diferencia compuesta puede superar el ahorro tributario inicial.",
  },
  {
    title: "Cuenta AFC: la mejor aliada si vas a comprar vivienda o pagar hipoteca",
    description:
      "La Cuenta AFC mantiene el mismo escudo en retención en la fuente que el FPV sin cobrar comisión anual de fondo de inversión. Si destinas el retiro a cuota inicial o amortización de crédito hipotecario/leasing habitacional, conservas la exención sin esperar 10 años.",
  },
  {
    title: "Cuidado con el retiro anticipado sin requisito (retención contingente)",
    description:
      "Si retiras de un FPV antes de 10 años (salvo vivienda o pensión) o de una AFC para un fin distinto a vivienda, la entidad practica la retención contingente que dejaste de pagar más retención sobre los rendimientos.",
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
  const guides = resolveCalculatorGuides("fpv-vs-afc-vs-etf-colombia", blogs);
  const faqs = CALCULATOR_FAQS["fpv-vs-afc-vs-etf-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora FPV vs. Cuenta AFC vs. ETF Directo en Colombia",
          description:
            "Compara el beneficio tributario en retención Art. 383 ET (tope 40% / 1.340 UVT de Ley 2277) frente a comisiones en FPV, AFC para vivienda y ETF directo.",
          slug: "fpv-vs-afc-vs-etf-colombia",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA <span className="text-primary">FPV VS. AFC</span> VS.
            ETF DIRECTO EN COLOMBIA
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Mide cuándo el ahorro en <strong>retención en la fuente</strong>{" "}
            de FPV o AFC (Ley 2277) supera las comisiones frente a invertir{" "}
            <strong>directo en ETFs / MGC</strong>.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <FpvAfcEtfCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="fpv-afc-etf" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="fpv-vs-afc-vs-etf-colombia"
        guides={guides}
      />
    </div>
  );
}
