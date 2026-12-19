import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import CdtLadderCalculator from "@/components/CommonComponents/CdtLadderCalculator";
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
    "Calculadora de CDT Escalera (90, 180 y 360 días) vs. Cuenta Remunerada Colombia | Monopolombiano",
  description:
    "Simula una escalera de CDTs en Colombia combinada con cajitas remuneradas EA (Nu, Lulo, Pibank, Bold, Global66) con retención del 4% vs. 7%, calendario trimestral de liquidez y alerta Fogafín.",
  keywords: [
    "calculadora cdt escalera colombia",
    "cdt ladder colombia 90 180 360 dias",
    "cdt o cuenta remunerada colombia",
    "simulador cdt retencion 4 por ciento",
    "escalera de cdts liquidez trimestral",
    "mejor rentabilidad cdt y cajitas ea colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de CDT Escalera vs. Cuenta Remunerada en Colombia | Monopolombiano",
    description:
      "Maximiza tasa fija en CDTs sin perder liquidez trimestral combinando peldaños a 90, 180 y 360 días con cuentas remuneradas EA en vivo.",
    url: "https://monopolombiano.com/calculadoras/cdt-escalera-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de CDT Escalera en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical: "https://monopolombiano.com/calculadoras/cdt-escalera-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora de CDT Escalera vs. Cuenta Remunerada Colombia",
    description:
      "Compara CDT a 90/180/360 días + cajita EA contra 100% cuenta remunerada o CDT único.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Cómo funciona una Escalera de CDTs en Colombia?",
    description:
      "En lugar de amarrar el 100% de tu dinero en un único CDT a 1 año, divides tu capital entre una cajita remunerada líquida y tres CDTs escalonados a 90, 180 y 360 días. Así cada trimestre se libera un tramo de capital + intereses sin penalidades ni pérdida de rendimientos.",
  },
  {
    title: "El truco de renovar a 360 días tras cada vencimiento",
    description:
      "Al vencer el CDT de 90 días en el mes 3 (y luego el de 180 días en el mes 6), si los renuevas a 12 meses conservas vencimientos escalonados cada trimestre mientras todo tu dinero pasa a ganar la tasa larga de 360 días.",
  },
  {
    title: "Retención en la fuente: 4% en CDTs vs. 7% en cuentas remuneradas",
    description:
      "En Colombia los rendimientos de CDTs tienen retención del 4% sobre intereses ganados, mientras que en cuentas de ahorro remuneradas la tarifa general es del 7% (cuando supera la base diaria UVT). Comparar siempre la ganancia neta evita sorpresas.",
  },
  {
    title: "Cobertura Fogafín de $50 millones y control del 4x1000",
    description:
      "Si tu ahorro total supera $50.000.000 COP, conviene distribuir los CDTs y la cajita entre 2 o más bancos vigilados para mantener cubierto todo el capital bajo Fogafín, evitando movimientos innecesarios que activen el 4x1000.",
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
  const guides = resolveCalculatorGuides("cdt-escalera-colombia", blogs);
  const faqs = CALCULATOR_FAQS["cdt-escalera-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de CDT Escalera (90, 180 y 360 días) vs. Cuenta Remunerada",
          description:
            "Simula una escalera de CDTs combinada con cuentas remuneradas EA en Colombia, retención del 4% vs. 7%, calendario trimestral de liquidez y cobertura Fogafín.",
          slug: "cdt-escalera-colombia",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">CDT ESCALERA</span> VS. CUENTA
            REMUNERADA
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Combina <strong>CDTs a 90, 180 y 360 días</strong> con tu{" "}
            <strong>cajita remunerada EA</strong> en vivo para capturar mejor
            tasa neta sin perder liquidez trimestral.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <CdtLadderCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="cdt-escalera" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="cdt-escalera-colombia"
        guides={guides}
      />
    </div>
  );
}
