import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import CreditCardRealCostCalculator from "@/components/CommonComponents/CreditCardRealCostCalculator";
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
    "Simulador Costo Real de Tarjeta de Crédito en Cuotas vs. Avance vs. Libre Inversión | Monopolombiano",
  description:
    "Calcula cuánto cuesta realmente diferir compras con tarjeta de crédito a 6–36 cuotas en Colombia frente a un avance en efectivo (interés desde el día 1), crédito de libre inversión o ahorro en cuenta EA.",
  keywords: [
    "costo real tarjeta de credito cuotas colombia",
    "simulador avance tarjeta de credito colombia",
    "tasa de usura sfc tarjeta de credito",
    "tarjeta de credito vs libre inversion colombia",
    "intereses desde el dia 1 avance tarjeta",
    "cuota de manejo y seguro tarjeta de credito",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Simulador Costo Real de Tarjeta de Crédito en Cuotas vs. Avance | Monopolombiano",
    description:
      "Compara pagar a 1 cuota, diferir a 6–36 meses, hacer un avance en efectivo o tomar un crédito de libre inversión en Colombia.",
    url: "https://monopolombiano.com/calculadoras/costo-real-tarjeta-credito-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador Costo Real de Tarjeta de Crédito en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/costo-real-tarjeta-credito-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Costo Real de Tarjeta de Crédito vs. Avance vs. Libre Inversión",
    description:
      "Mide la TEA real todo incluido de diferir compras o hacer avances frente a alternativas más baratas en Colombia.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Por qué 1 cuota tiene $0 de interés pero un avance cobra desde el día 1?",
    description:
      "En Colombia, las compras nacionales a 1 cuota disfrutan de periodo de gracia hasta la fecha límite de pago del extracto. En cambio, un avance en efectivo empieza a generar intereses diarios desde el mismo día del retiro, además de comisión fija y posible 4x1000.",
  },
  {
    title: "Cuota de manejo + seguro de deudores disparan la TEA real en compras pequeñas",
    description:
      "Cuando difieres $1.500.000 o $3.000.000 a 12–24 meses, pagar $29.000 de cuota de manejo y $9.500 de seguro mensual puede llevar tu tasa efectiva real muy por encima de la tasa de usura certificada por la Superintendencia Financiera.",
  },
  {
    title: "¿Cuándo conviene pedir un crédito de libre inversión o libranza en su lugar?",
    description:
      "Si necesitas financiar un gasto grande entre 12 y 36 meses, un crédito de libre inversión o libranza suele costar entre 8 y 12 puntos EA menos que la tarjeta de crédito y evita bloquear tu cupo rotativo.",
  },
  {
    title: "¿Ya tienes el saldo diferido? Evalúa compra de cartera o tarjeta $0 cuota",
    description:
      "Si ya pagas intereses altos en tu tarjeta actual, puedes simular una compra de cartera para bajar tasa y cancelar cuotas de manejo, o migrar tus compras diarias a 1 cuota en una tarjeta sin cuota de manejo.",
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
    "costo-real-tarjeta-credito-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["costo-real-tarjeta-credito-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador de Costo Real de Tarjeta de Crédito en Cuotas vs. Avance vs. Libre Inversión",
          description:
            "Compara el costo total y TEA real todo incluido de diferir compras en tarjeta de crédito o hacer avances en Colombia frente a un crédito de libre inversión o ahorro previo.",
          slug: "costo-real-tarjeta-credito-colombia",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            COSTO REAL DE{" "}
            <span className="text-primary">TARJETA DE CRÉDITO</span> EN CUOTAS
            VS. AVANCE
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Calcula intereses cercanos a <strong>usura SFC</strong>, cuota de
            manejo, seguro e <strong>interés desde el día 1</strong> en avances
            frente a libre inversión.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <CreditCardRealCostCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="costo-real-tarjeta" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="costo-real-tarjeta-credito-colombia"
        guides={guides}
      />
    </div>
  );
}
