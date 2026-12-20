import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import EtfInvestmentCalculator from "@/components/CommonComponents/EtfInvestmentCalculator";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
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
    "Calculadora de Inversión en ETFs y S&P 500 desde Colombia (TRM y Tributación) | Monopolombiano",
  description:
    "Simula tus aportes mensuales en ETFs (S&P 500, UCITS o globales) desde Colombia comparando MGC/BVC (Art. 36-1 ET) vs. bróker en USD, retención de dividendos (15% vs. 30%), TRM y cuenta remunerada EA.",
  keywords: [
    "calculadora invertir en etfs desde colombia",
    "simulador sp 500 colombia trm",
    "mgc colombia vs broker internacional",
    "tributacion etfs colombia art 36-1",
    "retencion dividendos 15 vs 30 ucits colombia",
    "invertir en acciones estados unidos desde colombia",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Inversión en ETFs y S&P 500 desde Colombia | Monopolombiano",
    description:
      "Compara invertir en ETFs por MGC local vs. bróker internacional en USD ajustando TRM, comisiones, retención de dividendos e inflación.",
    url: "https://monopolombiano.com/calculadoras/inversion-etfs-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Inversión en ETFs desde Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical: "https://monopolombiano.com/calculadoras/inversion-etfs-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Calculadora de ETFs y S&P 500 desde Colombia (TRM & Tributación)",
    description:
      "Simula MGC local vs. bróker USD y cuenta remunerada EA con retención de dividendos y proyección de TRM.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "MGC en Colombia vs. Bróker internacional en USD",
    description:
      "Operar por el Mercado Global Colombiano (MGC en la BVC) permite invertir en pesos y acceder potencialmente a la exención del Art. 36-1 ET en venta de valores listados que cumplan requisitos legales; un bróker exterior en USD ofrece mayor variedad de ETFs y liquidez, pero exige asumir giro cambiario y ganancia ocasional al vender.",
  },
  {
    title: "Dividendos: ¿por qué importa elegir UCITS (15%) vs. EE. UU. (30%)?",
    description:
      "Colombia no tiene tratado de doble tributación vigente con Estados Unidos, por lo que los dividendos de ETFs domiciliados en EE. UU. (como VOO o SPY) sufren retención del 30% en origen. Los ETFs UCITS domiciliados en Irlanda (como CSPX o VWRA) suelen tener retención interna del 15%.",
  },
  {
    title: "El impacto de la TRM y la inflación en pesos colombianos",
    description:
      "Tu patrimonio real en Colombia combina el retorno del ETF en dólares más la variación del tipo de cambio COP/USD (TRM) menos comisiones de entrada, impuestos y la inflación local (IPC).",
  },
  {
    title: "¿Cuándo conviene dejar el dinero en cuenta remunerada o CDT?",
    description:
      "Para metas menores a 2–3 años (como cuota inicial de vivienda o fondo de emergencia), la volatilidad bursátil y de la TRM puede jugar en contra: en ese horizonte las cuentas remuneradas EA o CDTs ofrecen mayor certidumbre.",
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
  const guides = resolveCalculatorGuides("inversion-etfs-colombia", blogs);
  const faqs = CALCULATOR_FAQS["inversion-etfs-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Inversión en ETFs y Acciones desde Colombia",
          description:
            "Simula aportes periódicos en ETFs (S&P 500 / globales) desde Colombia comparando MGC local vs. bróker en USD, TRM, dividendos y cuenta remunerada EA.",
          slug: "inversion-etfs-colombia",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE INVERSIÓN EN{" "}
            <span className="text-primary">ETFs Y S&amp;P 500</span> DESDE
            COLOMBIA
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Proyecta tus aportes en <strong>ETFs internacionales</strong>{" "}
            comparando <strong>MGC Colombia vs. Bróker en USD</strong>,
            retención de dividendos, TRM e inflación frente a una cuenta
            remunerada EA.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <EtfInvestmentCalculator
          initialTrmCop={marketData.trmCop}
          profitability={marketData.profitability}
        />

        <CalculatorResultCta calculatorId="inversion-etfs" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="inversion-etfs-colombia"
        guides={guides}
      />
    </div>
  );
}
