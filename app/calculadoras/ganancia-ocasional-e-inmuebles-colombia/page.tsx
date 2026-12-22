import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import CapitalGainsCalculator from "@/components/CommonComponents/CapitalGainsCalculator";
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
    "Calculadora de Ganancia Ocasional y Venta de Inmuebles / Acciones Colombia | Monopolombiano",
  description:
    "Calcula la retención del 1% en notaría, ganancia ocasional del 15% (Ley 2277), exención Art. 311-1 ET (5.000 UVT vivienda) y Art. 36-1 ET (BVC/MGC), y el saldo libre neto al vender inmuebles o acciones en Colombia.",
  keywords: [
    "calculadora ganancia ocasional colombia",
    "retencion 1 por ciento venta inmueble notaria",
    "exencion art 311-1 et 5000 uvt vivienda afc",
    "impuesto venta apartamento casa colombia",
    "ganancia ocasional acciones etf art 36-1 et",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Ganancia Ocasional y Venta de Inmuebles en Colombia | Monopolombiano",
    description:
      "Simula retención notarial del 1%, tarifa del 15% de ganancia ocasional, exenciones del Estatuto Tributario y efectivo neto en Colombia.",
    url: "https://monopolombiano.com/calculadoras/ganancia-ocasional-e-inmuebles-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Ganancia Ocasional en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/ganancia-ocasional-e-inmuebles-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ganancia Ocasional y Venta de Inmuebles en Colombia",
    description:
      "Estima retención 1%, ganancia ocasional 15%, exención Art. 311-1 ET y liquidez neta tras impuestos.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "La regla clave de los 2 años: ganancia ocasional (15%) vs. renta ordinaria",
    description:
      "Si el inmueble o las acciones estuvieron en tu patrimonio al menos 2 años antes de la venta, la utilidad tributa como ganancia ocasional al 15% bajo la Ley 2277. Si vendes antes de cumplir 2 años, la utilidad se suma a tu renta líquida ordinaria (tarifa de hasta 39%).",
  },
  {
    title: "Retención notarial del 1% en venta de inmuebles (Art. 398 ET)",
    description:
      "Cuando una persona natural vende un bien raíz en Colombia, la notaría practica una retención del 1% sobre el precio de venta. No es un impuesto adicional: es un anticipo que descuentas del impuesto total al presentar tu declaración de renta.",
  },
  {
    title: "Exención Art. 311-1 ET: hasta 5.000 UVT en vivienda de habitación",
    description:
      "Las primeras 5.000 UVT de ganancia en la venta de tu casa o apartamento de habitación pueden quedar exentas si depositas el dinero en una Cuenta AFC o FPV para comprar nueva vivienda o cancelar tu crédito hipotecario vigente.",
  },
  {
    title: "Acciones en BVC/MGC (Art. 36-1 ET) vs. bróker internacional",
    description:
      "La enajenación de acciones inscritas en la Bolsa de Valores de Colombia o en el Mercado Global Colombiano (<= 3% de las acciones en circulación en un año) goza de exención tributaria bajo el Art. 36-1 ET, a diferencia de vender en un bróker del exterior.",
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
    "ganancia-ocasional-e-inmuebles-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["ganancia-ocasional-e-inmuebles-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Ganancia Ocasional e Impuesto en Venta de Inmuebles y Acciones",
          description:
            "Calcula retención del 1% en notaría, ganancia ocasional del 15%, exención Art. 311-1 ET (5.000 UVT) y Art. 36-1 ET, y saldo libre neto en Colombia.",
          slug: "ganancia-ocasional-e-inmuebles-colombia",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">GANANCIA OCASIONAL</span> E INMUEBLES
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Calcula la <strong>retención del 1%</strong>, impuesto del{" "}
            <strong>15%</strong>, exenciones Art. 311-1 / 36-1 ET y tu{" "}
            <strong>saldo libre neto</strong> en Colombia.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <CapitalGainsCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="ganancia-ocasional" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="ganancia-ocasional-e-inmuebles-colombia"
        guides={guides}
      />
    </div>
  );
}
