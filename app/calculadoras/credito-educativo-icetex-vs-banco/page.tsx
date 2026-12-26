import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import EducationCreditCalculator from "@/components/CommonComponents/EducationCreditCalculator";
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
    "Simulador de Crédito Educativo ICETEX vs. Crédito Bancario en Colombia | Monopolombiano",
  description:
    "Compara el costo total, intereses capitalizados, período de gracia y abonos a capital entre crédito educativo ICETEX (IPC + spread), crédito educativo bancario y libre inversión en Colombia.",
  keywords: [
    "simulador credito educativo icetex vs banco",
    "icetex o credito bancario colombia",
    "capitalizacion intereses icetex periodo de gracia",
    "cuanto se paga de icetex en colombia",
    "credito universitario colombia abono a capital",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Simulador Crédito Educativo ICETEX vs. Banco en Colombia | Monopolombiano",
    description:
      "Mide la diferencia real entre financiar tu universidad o posgrado con ICETEX (IPC + spread y período de gracia), banco educativo o libre inversión.",
    url: "https://monopolombiano.com/calculadoras/credito-educativo-icetex-vs-banco",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador Crédito Educativo ICETEX vs Banco en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/credito-educativo-icetex-vs-banco",
  },
  twitter: {
    card: "summary_large_image",
    title: "Crédito Educativo ICETEX vs. Crédito Bancario en Colombia",
    description:
      "Compara tasa IPC + spread, período de gracia, capitalización de intereses y abonos extra a capital.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Por qué sube tanto la deuda del ICETEX si no pagas intereses al estudiar?",
    description:
      "En modalidades de largo plazo (como 0% o 25% durante estudios), los intereses generados cada semestre y durante el período de gracia se suman al saldo pendiente (capitalización). Aunque la tasa IPC + spread sea menor que la de un banco, el saldo al graduarte puede crecer entre 15% y 35% si no cubres al menos el interés mensual mientras estudias.",
  },
  {
    title: "ICETEX (IPC + spread) vs. Crédito Educativo Bancario",
    description:
      "El crédito educativo bancario suele cobrar entre 15% y 20% EA y exigir pago inmediato desde el primer mes de cada semestre, lo que exige flujo de caja durante la carrera pero evita acumular saldo al graduarse. ICETEX ofrece tasa atada al IPC y período de gracia para quienes aún no tienen ingresos estables.",
  },
  {
    title: "El poder de los abonos extra a capital desde el primer salario",
    description:
      "Una vez te gradúas y empiezas a trabajar, destinar una parte de tu prima o un abono fijo mensual directo a capital recorta drásticamente los años de deuda y evita pagar intereses compuestos sobre saldo acumulado.",
  },
  {
    title: "¿Estás planeando la carrera con varios años de anticipación?",
    description:
      "Si todavía faltan 3 a 15 años para entrar a la universidad o posgrado, combina este simulador con nuestra calculadora de Fondo de Educación Universitaria para proyectar el ahorro previo en cuenta EA, CDT o ETFs sin endeudarte.",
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

export default async function CreditoEducativoIcetexVsBancoPage() {
  const [profitability, blogs] = await Promise.all([
    fetchProfitabilitySafe(),
    fetchBlogsPreviewSafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "credito-educativo-icetex-vs-banco",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["credito-educativo-icetex-vs-banco"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador de Crédito Educativo ICETEX vs. Crédito Bancario en Colombia",
          description:
            "Compara tasa IPC + spread, período de gracia, pago de intereses en estudios y abonos extra a capital entre ICETEX, crédito educativo bancario y libre inversión.",
          slug: "credito-educativo-icetex-vs-banco",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            SIMULADOR{" "}
            <span className="text-primary">ICETEX VS. CRÉDITO BANCARIO</span>{" "}
            EN COLOMBIA
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Calcula cuánto cuesta financiar tu carrera o posgrado con ICETEX
            (IPC + spread y período de gracia) frente a crédito educativo
            bancario o libre inversión, y complementa con{" "}
            <Link
              href="/calculadoras/fondo-educacion-universitaria-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              fondo de educación universitaria
            </Link>{" "}
            y{" "}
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

        <EducationCreditCalculator profitability={profitability} />

        <CalculatorResultCta calculatorId="credito-educativo" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>

      <CalculatorRelatedGuides
        calculatorSlug="credito-educativo-icetex-vs-banco"
        guides={guides}
      />
    </div>
  );
}
