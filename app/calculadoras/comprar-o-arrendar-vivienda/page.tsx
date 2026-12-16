import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import BuyVsRentCalculator from "@/components/CommonComponents/BuyVsRentCalculator";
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
    "¿Comprar Vivienda o Arrendar e Invertir en Colombia? Simulador 2026 | Monopolombiano",
  description:
    "Calcula gratis si te conviene más comprar casa o apartamento con crédito/leasing en Colombia o seguir arrendando e invirtiendo tu cuota inicial en cuentas EA o CDT.",
  keywords: [
    "comprar o arrendar vivienda colombia",
    "calculadora comprar o arrendar apartamento",
    "conviene comprar casa o arrendar colombia",
    "invertir cuota inicial o comprar vivienda",
    "simulador comprar vs arrendar colombia",
    "leasing habitacional vs arriendo",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "¿Comprar Vivienda o Arrendar e Invertir en Colombia? | Monopolombiano",
    description:
      "Compara en segundos tu patrimonio neto a 5, 10 o 15 años entre comprar inmueble con hipoteca/leasing o arrendar e invertir la diferencia en cuentas EA y CDTs.",
    url: "https://monopolombiano.com/calculadoras/comprar-o-arrendar-vivienda",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador Comprar vs. Arrendar Vivienda en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/comprar-o-arrendar-vivienda",
  },
  twitter: {
    card: "summary_large_image",
    title: "¿Comprar Vivienda o Arrendar e Invertir en Colombia?",
    description:
      "Simulador colombiano que compara valorización, escrituración y crédito hipotecario frente a arrendar e invertir en cuentas remuneradas.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "Costo real de comprar más allá de la cuota",
    description:
      "Al comprar en Colombia no solo pagas la cuota del crédito o leasing: debes sumar entre 2% y 3% inicial en escrituración, boleta fiscal y registro, más costos recurrentes de administración, impuesto predial y mantenimiento.",
  },
  {
    title: "El costo de oportunidad de la cuota inicial",
    description:
      "Ese 20% o 30% de cuota inicial que entregas al inicio, si decides arrendar, puede generar rendimientos compuestos en cuentas remuneradas EA, CDTs o portafolios diversificados (descontando retención en la fuente).",
  },
  {
    title: "Paridad justa de flujo de caja mensual",
    description:
      "Cuando la cuota hipotecaria + mantenimiento supera al arriendo comparable, el simulador invierte automáticamente esa diferencia mensual a favor del escenario de arriendo; cuando el arriendo sube por IPC y supera al gasto del propietario, invierte el excedente a favor de comprar.",
  },
  {
    title: "Cuándo suele ganar cada decisión",
    description:
      "Arrendar e invertir suele ganar en horizontes cortos (1 a 5 años) o cuando las tasas hipotecarias están altas frente a un arriendo económico; comprar suele imponerse en horizontes largos (7+ años), con subsidios VIS/FNA o tasas competitivas.",
  },
  { title: "", description: "" },
];

async function fetchProfitabilitySafe(): Promise<Partial<ProfitabilityRatesMap> | null> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return null;
  try {
    return await client.fetch(
      profitabilityQuery,
      {},
      { next: { tags: ["profitability"] } },
    );
  } catch (error) {
    console.error("Error cargando tasas de rentabilidad para comprar vs arrendar:", error);
    return null;
  }
}

export default async function Page() {
  const [blogs, profitability] = await Promise.all([
    fetchBlogsPreviewSafe(),
    fetchProfitabilitySafe(),
  ]);
  const guides = resolveCalculatorGuides("comprar-o-arrendar-vivienda", blogs);
  const faqs = CALCULATOR_FAQS["comprar-o-arrendar-vivienda"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador Comprar Vivienda vs. Arrendar e Invertir en Colombia",
          description:
            "Compara el patrimonio neto de comprar vivienda con crédito o leasing frente a arrendar e invertir la cuota inicial y diferencia mensual en Colombia.",
          slug: "comprar-o-arrendar-vivienda",
          faqs,
        })}
      />
      <div className="min-h-screen p-4 md:p-6 max-w-5xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-11/12 md:w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            ¿COMPRAR VIVIENDA O <span className="text-primary">ARRENDAR E INVERTIR</span>?
          </h1>
          <p className="text-base md:text-lg text-tertiary font-canva-sans">
            Compara con números reales de Colombia si te conviene más{" "}
            <strong>comprar casa o apartamento</strong> (contando escrituración,
            predial, mantenimiento y valorización) o{" "}
            <strong>arrendar e invertir tu cuota inicial</strong> en cuentas
            remuneradas EA o CDTs.
          </p>
        </section>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
          <Link href="/calculadoras/simulador-de-leasing-y-vivienda">
            <Tag title="CRÉDITO Y LEASING" />
          </Link>
          <Link href="/calculadoras/calculadora-de-prima-y-cesantias#simulador-retiro-cesantias">
            <Tag title="USAR CESANTÍAS EN CUOTA INICIAL" />
          </Link>
        </div>

        <BuyVsRentCalculator profitability={profitability} />

        <CalculatorResultCta
          calculatorId="comprar-arrendar"
          contextLabel="Comprar vs. Arrendar"
        />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="comprar-o-arrendar-vivienda"
        guides={guides}
      />
    </div>
  );
}
