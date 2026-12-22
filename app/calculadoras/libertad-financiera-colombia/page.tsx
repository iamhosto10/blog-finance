import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import FinancialIndependenceCalculator from "@/components/CommonComponents/FinancialIndependenceCalculator";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import Tag from "@/components/CommonComponents/Tag";
import { CALCULATOR_FAQS } from "@/lib/calculatorFaqs";
import {
  fetchBlogsPreviewSafe,
  resolveCalculatorGuides,
} from "@/lib/calculatorGuides";
import { DEFAULT_ETF_TRM_COP } from "@/lib/etfInvestmentHelpers";
import type { Dolar } from "@/lib/interface";
import type { ProfitabilityRatesMap } from "@/lib/profitabilityRanking";
import { dolarQuery, profitabilityQuery } from "@/lib/queries";
import { client } from "@/lib/sanity";
import { buildCalculatorJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title:
    "Calculadora de Libertad Financiera Colombia (Regla del 4% ajustada por IPC y TRM) | Monopolombiano",
  description:
    "Calcula cuánto capital necesitas para vivir de tus inversiones en Colombia con la Regla del 4% (SWR), ajustando por inflación IPC, retención/impuestos, pensión parcial, TRM en vivo y comparativa frente a cuentas EA.",
  keywords: [
    "calculadora libertad financiera colombia",
    "regla del 4 por ciento colombia",
    "calculadora fire colombia",
    "cuanto dinero necesito para retirarme en colombia",
    "retiro seguro swr inflacion ipc colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Libertad Financiera y Regla del 4% en Colombia | Monopolombiano",
    description:
      "Estima tu Número FIRE en COP y USD, años hasta el retiro y sensibilidad del 3,5%, 4% y 4,5% frente a cuentas remuneradas EA.",
    url: "https://monopolombiano.com/calculadoras/libertad-financiera-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Libertad Financiera en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/libertad-financiera-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Libertad Financiera Colombia (Regla del 4% + IPC + TRM)",
    description:
      "Calcula tu meta FIRE en pesos de hoy, años hasta la libertad financiera y tasa de retiro seguro en Colombia.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Cómo se adapta la Regla del 4% a la inflación colombiana (IPC)?",
    description:
      "La regla clásica del 4% asume retirar el 4% del portafolio el primer año y ajustar ese monto cada año por inflación. Como en Colombia el IPC histórico suele ser más alto que en EE. UU., modelar tu ahorro con retorno real (retorno nominal descontando IPC) evita sobrestimar tu poder adquisitivo futuro.",
  },
  {
    title: "Por qué incluir un arrastre tributario realista al retirar",
    description:
      "Si inviertes a través del Mercado Global Colombiano (MGC) y cumples los requisitos del Art. 36-1 ET, tus ganancias de capital pueden resultar exentas; en brókeres internacionales o dividendos aplica retención y ganancia ocasional. Ajustar tu SWR efectiva por ese arrastre fiscal hace tu plan mucho más sólido.",
  },
  {
    title: "El papel de la TRM y la diversificación en dólares",
    description:
      "Mantener parte del portafolio en ETFs globales en USD o activos indexados protege tus metas frente a devaluaciones del peso colombiano a largo plazo, mientras que una cajita remunerada EA en COP cubre tus gastos de corto plazo sin riesgo de vender acciones en caídas.",
  },
  {
    title: "Combinar pensión obligatoria (Colpensiones/RAIS) reduce tu Número FIRE",
    description:
      "Si esperas recibir una mesada pensional futura o renta de un inmueble, solo necesitas que tu portafolio financie la brecha mensual restante. Puedes simular esa combinación directamente con nuestro comparador de pensión y ETFs.",
  },
  { title: "", description: "" },
];

async function fetchMarketDataSafe(): Promise<{
  profitability: Partial<ProfitabilityRatesMap> | null;
  trmCop: number;
}> {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    return { profitability: null, trmCop: DEFAULT_ETF_TRM_COP };
  }
  try {
    const [profitability, dolar] = await Promise.all([
      client.fetch<Partial<ProfitabilityRatesMap>>(
        profitabilityQuery,
        {},
        { next: { tags: ["profitability", "global-data"] } },
      ),
      client.fetch<Dolar | null>(
        dolarQuery,
        {},
        { next: { tags: ["global-data"] } },
      ),
    ]);
    const trmCop =
      dolar?.valor && Number.isFinite(dolar.valor) && dolar.valor > 500
        ? dolar.valor
        : DEFAULT_ETF_TRM_COP;
    return { profitability: profitability ?? null, trmCop };
  } catch {
    return { profitability: null, trmCop: DEFAULT_ETF_TRM_COP };
  }
}

export default async function Page() {
  const [blogs, marketData] = await Promise.all([
    fetchBlogsPreviewSafe(),
    fetchMarketDataSafe(),
  ]);
  const guides = resolveCalculatorGuides("libertad-financiera-colombia", blogs);
  const faqs = CALCULATOR_FAQS["libertad-financiera-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Libertad Financiera y Regla del 4% en Colombia",
          description:
            "Estima tu capital objetivo FIRE en Colombia ajustado por IPC, impuestos, TRM y pensión parcial frente a cuentas remuneradas EA.",
          slug: "libertad-financiera-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">LIBERTAD FINANCIERA</span> EN
            COLOMBIA (REGLA DEL 4% + IPC)
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Descubre cuánto capital necesitas invertir hoy en{" "}
            <Link
              href="/calculadoras/inversion-etfs-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              ETFs globales
            </Link>{" "}
            y{" "}
            <Link
              href="/calculadoras/calculadora-de-rentabilidad"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              cuentas remuneradas EA
            </Link>{" "}
            para vivir de tus rendimientos en Colombia ajustados por inflación
            (IPC), impuestos y{" "}
            <Link
              href="/calculadoras/pension-colpensiones-vs-rais"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              pensión proyectada
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <FinancialIndependenceCalculator
          profitability={marketData.profitability}
          trmCop={marketData.trmCop}
        />

        <CalculatorResultCta calculatorId="libertad-financiera" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="libertad-financiera-colombia"
        guides={guides}
      />
    </div>
  );
}
