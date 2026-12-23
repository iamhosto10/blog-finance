import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import EducationGoalCalculator from "@/components/CommonComponents/EducationGoalCalculator";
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
    "Calculadora de Fondo de Educación Universitaria y Metas en USD vs. COP | Monopolombiano",
  description:
    "Proyecta el costo futuro de la universidad o posgrado en COP o USD con inflación educativa y TRM en vivo, comparando Cuenta EA, CDT, ETFs y seguro educativo prepagado en Colombia.",
  keywords: [
    "fondo educacion universitaria colombia",
    "ahorrar en dolares vs pesos para universidad",
    "seguro educativo vs etf colombia",
    "calculadora meta en dolares trm colombia",
    "plan ahorro universitario cdt o etf",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Calculadora de Fondo de Educación Universitaria y Metas USD vs. COP | Monopolombiano",
    description:
      "Simula cuánto debes ahorrar al mes para cubrir matrícula universitaria o posgrado en COP o USD comparando Cuenta EA, CDT, ETFs y seguros prepagados.",
    url: "https://monopolombiano.com/calculadoras/fondo-educacion-universitaria-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Calculadora Fondo de Educación Universitaria Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/fondo-educacion-universitaria-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Fondo de Educación Universitaria y Metas USD vs. COP",
    description:
      "Proyecta inflación educativa, TRM y el aporte mensual exacto en Cuenta EA, CDT o ETFs en Colombia.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "¿Por qué ajustar la meta por inflación educativa (y TRM si es en USD)?",
    description:
      "Las matrículas universitarias en Colombia suelen crecer por encima del IPC general o al ritmo de costos docentes e infraestructura. Si planeas estudiar en el exterior o ahorrar para una meta dolarizada, también debes incluir la proyección de devaluación de la TRM.",
  },
  {
    title: "¿Cuándo conviene CDT / Cuenta EA y cuándo ETFs en USD/MGC?",
    description:
      "Para metas de 1 a 4 años la prioridad es proteger el capital sin volatilidad usando cuentas remuneradas EA o escaleras de CDTs. Para horizontes de 6 a 18 años, un portafolio diversificado de ETFs globales en USD o MGC (Art. 36-1 ET) suele superar ampliamente a la inflación educativa.",
  },
  {
    title: "Cómo evaluar un seguro o fideicomiso educativo prepagado",
    description:
      "Las pólizas educativas prepagadas garantizan los semestres futuros sin importar cuánto suba la matrícula, lo cual reduce el riesgo de inflación educativa. Comparar su prima hoy contra invertir ese mismo monto en ETFs o CDT te muestra el costo de oportunidad real.",
  },
  {
    title: "Subir el aporte mensual con la inflación hace la meta más alcanzable",
    description:
      "Ajustar tu ahorro mensual cada año al ritmo de la inflación (o de tus incrementos salariales) reduce drásticamente el esfuerzo inicial que necesitas hoy frente a mantener una cuota congelada durante 10 o 18 años.",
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
  const guides = resolveCalculatorGuides(
    "fondo-educacion-universitaria-colombia",
    blogs,
  );
  const faqs = CALCULATOR_FAQS["fondo-educacion-universitaria-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Calculadora de Fondo de Educación Universitaria y Metas USD vs. COP",
          description:
            "Proyecta metas educativas a 1–25 años en COP o USD ajustadas por inflación educativa y TRM comparando Cuenta EA, CDT, ETFs y seguro prepagado.",
          slug: "fondo-educacion-universitaria-colombia",
          faqs,
        })}
      />

      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            CALCULADORA DE{" "}
            <span className="text-primary">FONDO DE EDUCACIÓN</span> Y METAS
            EN USD VS. COP
          </h1>
          <p className="font-canva-sans text-base leading-relaxed text-tertiary md:text-lg">
            Estima cuánto costará la universidad o posgrado en el futuro y
            compara financiarlo con{" "}
            <Link
              href="/calculadoras/calculadora-de-rentabilidad"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              cuentas remuneradas EA
            </Link>
            ,{" "}
            <Link
              href="/calculadoras/cdt-escalera-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              CDTs en COP
            </Link>{" "}
            o{" "}
            <Link
              href="/calculadoras/inversion-etfs-colombia"
              className="font-semibold text-secondary underline hover:text-secondary/80"
            >
              ETFs globales en USD/MGC
            </Link>
            .
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <EducationGoalCalculator
          profitability={marketData.profitability}
          trmCop={marketData.trmCop}
        />

        <CalculatorResultCta calculatorId="fondo-educacion" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="fondo-educacion-universitaria-colombia"
        guides={guides}
      />
    </div>
  );
}
