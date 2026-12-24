import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import LifeInsuranceVsInvestCalculator from "@/components/CommonComponents/LifeInsuranceVsInvestCalculator";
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
    "Simulador Seguro de Vida con Ahorro vs. Seguro a Término e Inversión Directa en Colombia | Monopolombiano",
  description:
    "Compara comisiones de gestión, penalidad de rescate, liquidez y patrimonio neto en COP e IPC entre un Seguro de Vida con Ahorro y comprar Seguro a Término + invertir la diferencia en ETFs (MGC), CDT o Cuenta EA en Colombia.",
  keywords: [
    "seguro de vida con ahorro vs inversion directa colombia",
    "seguro dotal vs etf cdt colombia",
    "comprar seguro a termino e invertir la diferencia",
    "comisiones seguro de vida con ahorro colombia",
    "simulador seguro con ahorro vs cuenta remunerada",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Simulador Seguro de Vida con Ahorro vs. Inversión Directa | Monopolombiano",
    description:
      "Calcula el impacto real de las comisiones anuales, rescate anticipado y cobertura comparando Seguro con Ahorro frente a Seguro a Término + ETF, CDT o Cuenta EA.",
    url: "https://monopolombiano.com/calculadoras/seguro-vida-ahorro-vs-inversion-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador Seguro de Vida con Ahorro vs Inversión Directa",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/seguro-vida-ahorro-vs-inversion-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Seguro de Vida con Ahorro vs. Seguro a Término + ETF / CDT",
    description:
      "Compara comisiones, liquidez, cobertura y patrimonio real en COP frente a invertir directamente en Colombia.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Por qué suele ganar 'comprar término e invertir la diferencia'?",
    description:
      "Un seguro de vida con ahorro (o póliza dotal) mezcla protección e inversión bajo un mismo contrato con costos de administración, gastos comerciales y mortalidad que suelen restar entre 1,8% y 3,0% anual al rendimiento. Al separar una póliza a término pura para proteger a tu familia e invertir el excedente en ETFs de bajo costo o CDTs, conservas la misma cobertura con mayor crecimiento compuesto.",
  },
  {
    title: "El riesgo oculto de las tablas de rescate y baja liquidez",
    description:
      "Si tienes una emergencia financiera entre el año 2 y el año 8 y necesitas cancelar un seguro con ahorro, los valores de rescate suelen aplicar penalidades fuertes. Con inversión directa en cuenta remunerada EA, CDT escalonado o ETFs líquidos, nunca pierdes acceso a tu capital.",
  },
  {
    title: "Cuándo sí puede tener sentido un seguro con componente de ahorro",
    description:
      "Puede resultar útil para personas con disciplina de ahorro muy baja que necesitan un débito automático forzoso, o en estrategias sucesorales específicas donde la designación directa de beneficiarios agiliza la entrega fuera de sucesión.",
  },
  {
    title: "Complementa con beneficio tributario si buscas optimizar renta",
    description:
      "Si tu objetivo principal es reducir retención en la fuente bajo la Ley 2277 sin amarrarte a un seguro costoso, evalúa también nuestra calculadora de FPV vs. Cuenta AFC vs. ETF directo para revisar tu cupo disponible dentro del límite de 1.340 UVT.",
  },
  { title: "", description: "" },
];

async function fetchProfitabilitySafe(): Promise<Partial<ProfitabilityRatesMap> | null> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) return null;
  try {
    return await client.fetch<Partial<ProfitabilityRatesMap>>(
      profitabilityQuery,
      {},
      { next: { tags: ["profitability"] } },
    );
  } catch {
    return null;
  }
}

export default async function SeguroVidaAhorroVsInversionPage() {
  const [profitability, blogs] = await Promise.all([
    fetchProfitabilitySafe(),
    fetchBlogsPreviewSafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "seguro-vida-ahorro-vs-inversion-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["seguro-vida-ahorro-vs-inversion-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador de Seguro de Vida con Ahorro vs. Seguro a Término e Inversión Directa en Colombia",
          description:
            "Compara comisiones, liquidez, penalidad de rescate y patrimonio neto en COP entre Seguro de Vida con Ahorro y Seguro a Término + ETFs, CDT o Cuenta Remunerada EA.",
          slug: "seguro-vida-ahorro-vs-inversion-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            SEGURO DE VIDA CON AHORRO VS.{" "}
            <span className="text-primary">SEGURO A TÉRMINO E INVERSIÓN</span>
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Compara cuánto patrimonio neto acumulas con la misma protección
            familiar entre una póliza con ahorro y separar seguro puro más{" "}
            <Link
              href="/calculadoras/inversion-etfs-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              ETFs (MGC/USD)
            </Link>
            ,{" "}
            <Link
              href="/calculadoras/fpv-vs-afc-vs-etf-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              FPV / AFC (Ley 2277)
            </Link>{" "}
            o{" "}
            <Link
              href="/calculadoras/libertad-financiera-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              libertad financiera
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <LifeInsuranceVsInvestCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="seguro-vida-ahorro" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>

      <CalculatorRelatedGuides
        calculatorSlug="seguro-vida-ahorro-vs-inversion-colombia"
        guides={guides}
      />
    </div>
  );
}
