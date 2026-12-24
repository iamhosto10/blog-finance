import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import RemittancesFreelanceCalculator from "@/components/CommonComponents/RemittancesFreelanceCalculator";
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
    "Calculadora de Remesas y Pagos Internacionales para Freelancers en Colombia | Monopolombiano",
  description:
    "Compara cuánto dinero neto en COP recibes por pagos en dólares o remesas en Colombia entre Global66, Wise, Payoneer y giro SWIFT bancario, incluyendo spread sobre TRM, comisiones y 4x1000.",
  keywords: [
    "calculadora remesas freelancers colombia",
    "global66 vs wise vs payoneer colombia",
    "recibir dolares en colombia mejor tasa",
    "giro swift banco colombia comision y spread trm",
    "cuanto llega en pesos por pago en dolares",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Remesas y Pagos Internacionales para Freelancers | Monopolombiano",
    description:
      "Mide spread cambiario sobre TRM, comisiones fijas/SWIFT y 4x1000 al traer dólares a Colombia por Global66, Wise, Payoneer o banco tradicional.",
    url: "https://monopolombiano.com/calculadoras/remesas-pagos-freelancers-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora de Remesas y Pagos Internacionales en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/remesas-pagos-freelancers-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Remesas y Pagos Freelancers en Colombia (Global66 vs. Wise vs. SWIFT)",
    description:
      "Calcula cuántos pesos colombianos netos recibes por tus pagos en USD tras spread TRM, comisiones y 4x1000.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Por qué el spread cambiario pesa más que la comisión fija?",
    description:
      "Muchas plataformas anuncian '$0 de comisión', pero pagan el dólar entre 2,5% y 4,5% por debajo de la TRM oficial. En un pago de $3.000 USD al mes, una diferencia de 3% en la tasa representa más de $4.000.000 COP perdidos al año frente a una billetera multimoneda con spread bajo.",
  },
  {
    title: "Global66 vs. Wise vs. Payoneer vs. Giro SWIFT bancario",
    description:
      "Global66 y Wise suelen ofrecer tasas muy cercanas a la TRM oficial con costos transparentes, mientras que Payoneer puede aplicar márgenes de retiro cercanos al 2%–3%. El giro SWIFT hacia bancos tradicionales suele combinar una tasa castigada y cobros fijos de recepción o banco intermediario.",
  },
  {
    title: "Cómo afecta el 4x1000 (GMF) y la exención de 350 UVT",
    description:
      "Si recibes tus dólares y luego transfieres o retiras en pesos desde una cuenta no exenta, se descuenta el 0,4% (4x1000). Marcar tu cuenta receptora principal como exenta te protege hasta 350 UVT mensuales (~$18,3M COP en 2026).",
  },
  {
    title: "Obligaciones de PILA, renta y facturación para freelancers",
    description:
      "Aunque recibas pagos del exterior en billeteras digitales o cuentas en USD, los ingresos percibidos por residentes fiscales en Colombia deben incluirse en tu declaración de renta, junto con tus aportes de seguridad social (PILA sobre el 40%) o evaluación de Régimen Simple.",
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

export default async function RemesasPagosFreelancersPage() {
  const [{ profitability, trmCop }, blogs] = await Promise.all([
    fetchMarketDataSafe(),
    fetchBlogsPreviewSafe(),
  ]);
  const guides = resolveCalculatorGuides(
    "remesas-pagos-freelancers-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["remesas-pagos-freelancers-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Remesas y Pagos Internacionales para Freelancers en Colombia",
          description:
            "Compara Global66, Wise, Payoneer y giro SWIFT bancario para recibir pagos en USD o remesas en Colombia tras spread TRM, comisiones y 4x1000.",
          slug: "remesas-pagos-freelancers-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">REMESAS Y PAGOS FREELANCERS</span>{" "}
            EN COLOMBIA
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Calcula cuántos pesos colombianos netos aterrizan realmente en tu
            cuenta al cobrar en dólares desde el exterior comparando{" "}
            <Link
              href="/calculadoras/global66"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              Global66
            </Link>
            ,{" "}
            <Link
              href="/calculadoras/tarifa-freelance-independientes"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              tarifa freelance y PILA 40%
            </Link>{" "}
            y{" "}
            <Link
              href="/calculadoras/regimen-simple-vs-ordinario-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              Régimen Simple (RST)
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <RemittancesFreelanceCalculator
          profitability={profitability}
          trmCop={trmCop}
        />

        <CalculatorResultCta calculatorId="remesas-freelancers" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>

      <CalculatorRelatedGuides
        calculatorSlug="remesas-pagos-freelancers-colombia"
        guides={guides}
      />
    </div>
  );
}
