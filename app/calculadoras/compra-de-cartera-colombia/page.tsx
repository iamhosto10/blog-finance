import { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import CalculatorRelatedGuides from "@/components/CommonComponents/CalculatorRelatedGuides";
import CalculatorResultCta from "@/components/CommonComponents/CalculatorResultCta";
import DebtConsolidationCalculator from "@/components/CommonComponents/DebtConsolidationCalculator";
import { FAQ } from "@/components/CommonComponents/FAQ/FAQ";
import { InfoSection } from "@/components/CommonComponents/InfoSection/InfoSection";
import JsonLd from "@/components/CommonComponents/JsonLd";
import Tag from "@/components/CommonComponents/Tag";
import { CALCULATOR_FAQS } from "@/lib/calculatorFaqs";
import {
  fetchBlogsPreviewSafe,
  resolveCalculatorGuides,
} from "@/lib/calculatorGuides";
import { buildCalculatorJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title:
    "Simulador de Compra de Cartera y Unificación de Deudas en Colombia | Monopolombiano",
  description:
    "Compara consolidar hasta 5 tarjetas y créditos en Colombia frente a seguir por separado o aplicar Avalancha: incluye seguro de deudores, cuota de manejo, tasa de equilibrio y reinversión del flujo liberado.",
  keywords: [
    "simulador compra de cartera colombia",
    "calculadora unificacion de deudas colombia",
    "consolidar tarjetas de credito colombia",
    "cuando conviene compra de cartera",
    "metodo avalancha vs compra de cartera",
    "cuota de manejo y seguro compra de cartera",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title:
      "Simulador de Compra de Cartera y Unificación de Deudas en Colombia | Monopolombiano",
    description:
      "Calcula el ahorro real en intereses, cuotas de manejo y meses al consolidar tus tarjetas y créditos en Colombia.",
    url: "https://monopolombiano.com/calculadoras/compra-de-cartera-colombia",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Simulador de Compra de Cartera en Colombia",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical:
      "https://monopolombiano.com/calculadoras/compra-de-cartera-colombia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Simulador de Compra de Cartera en Colombia (Deudas y Tarjetas)",
    description:
      "Evalúa si consolidar tus deudas realmente ahorra intereses y libera flujo de caja en Colombia.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const info = [
  {
    title: "La trampa de bajar la cuota alargando el plazo a 48 o 60 meses",
    description:
      "Muchas ofertas de compra de cartera en Colombia lucen atractivas porque reducen tu pago mensual, pero si extiendes demasiado el plazo puedes terminar pagando más intereses y seguros totales. Este simulador te muestra ambos escenarios con claridad.",
  },
  {
    title: "Cuotas de manejo y seguro de vida deudores sí cambian la cuenta",
    description:
      "Al cancelar 2 o 3 tarjetas con cuota de manejo de $25.000–$35.000 COP al mes ahorras flujo fijo, pero debes restar el seguro mensual y cualquier costo de estudio o 4x1000 del nuevo crédito para ver el ahorro neto real.",
  },
  {
    title: "El truco para salir años antes: reinvertir el flujo liberado",
    description:
      "Si tu presupuesto actual ya soporta las cuotas de hoy y la compra de cartera te baja la cuota mensual, usar esa diferencia como abono extraordinario a capital cada mes reduce drásticamente el plazo sin sacrificar tu estilo de vida.",
  },
  {
    title: "¿Cuándo gana el método Avalancha sin cambiar de banco?",
    description:
      "Si la nueva tasa ofrecida no reduce al menos 4–5 puntos frente a tu tasa ponderada o te exige costos altos de apertura, ordenar tus deudas de mayor a menor tasa EA (Avalancha) y reciclar las cuotas liberadas suele ser más rentable.",
  },
  { title: "", description: "" },
];

export default async function Page() {
  const blogs = await fetchBlogsPreviewSafe();
  const guides = resolveCalculatorGuides("compra-de-cartera-colombia", blogs);
  const faqs = CALCULATOR_FAQS["compra-de-cartera-colombia"];

  return (
    <div className="container md:-mt-6">
      <JsonLd
        data={buildCalculatorJsonLd({
          name: "Simulador de Compra de Cartera y Unificación de Deudas en Colombia",
          description:
            "Compara hasta 5 tarjetas o créditos en Colombia frente a una compra de cartera con seguro, cuota de manejo, tasa máxima de equilibrio y método Avalancha.",
          slug: "compra-de-cartera-colombia",
          faqs,
        })}
      />
      <div className="min-h-screen p-6 md:p-6 max-w-4xl mx-auto space-y-6">
        <section className="text-center space-y-4 w-5/6 mx-auto">
          <h1 className="font-agrandir font-bold text-secondary text-3xl md:text-4xl">
            SIMULADOR DE{" "}
            <span className="text-primary">COMPRA DE CARTERA</span> Y
            UNIFICACIÓN DE DEUDAS
          </h1>
          <p className="text-lg text-tertiary font-canva-sans">
            Descubre si consolidar tus <strong>tarjetas y créditos</strong> en
            Colombia realmente reduce intereses y{" "}
            <strong>cuotas de manejo</strong>, o si te conviene más acelerar con
            Avalancha.
          </p>
        </section>

        <div className="flex">
          <Link href="/calculadoras">
            <Tag title="CALCULADORAS" />
          </Link>
        </div>

        <DebtConsolidationCalculator />

        <CalculatorResultCta calculatorId="compra-cartera" />

        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />

        <InfoSection data={info} />

        <FAQ data={faqs} />
      </div>
      <CalculatorRelatedGuides
        calculatorSlug="compra-de-cartera-colombia"
        guides={guides}
      />
    </div>
  );
}
