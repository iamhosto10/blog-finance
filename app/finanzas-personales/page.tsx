import ArticleList from "@/components/ArticleList/ArticleList";
import ArticleShowcase from "@/components/ArticleShowcase/ArticleShowcase";
import CategoryHubConversionSection from "@/components/CategoryHub/CategoryHubConversionSection";
import AdBanner from "@/components/CommonComponents/Adsense/AdBanner";
import ArticleHome from "@/components/Home/ArticleHome/ArticleHome";
import { buildArticleCollectionItems } from "@/lib/categoryHubs";
import { getBlogsByCategory } from "@/lib/queries";
import { Metadata } from "next";
import React from "react";
import JsonLd from "@/components/CommonComponents/JsonLd";
import { buildCollectionPageJsonLd } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "Finanzas Personales",
  description:
    "Consejos prácticos sobre ahorro, inversión y manejo del dinero para las personas comunes.",
  keywords: [
    "finanzas",
    "ahorro",
    "inversión",
    "dinero",
    "presupuesto",
    "deudas",
    "creditos",
    "vivienda",
    "Finanzas en pareja",
    "educacion",
  ],
  icons: { icon: "/favicon.ico" },
  openGraph: {
    title: "Finanzas Personales | Monopolombiano",
    description:
      "Consejos prácticos sobre ahorro, inversión y manejo del dinero para las personas comunes en Colombia.",
    url: "https://monopolombiano.com/finanzas-personales",
    siteName: "Monopolombiano",
    images: [
      {
        url: "https://monopolombiano.com/og-image.jpg",
        width: 600,
        height: 600,
        alt: "Finanzas Personales",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  alternates: {
    canonical: "https://monopolombiano.com/finanzas-personales",
  },
  twitter: {
    card: "summary_large_image",
    title: "Finanzas Personales",
    description: "Aprende a manejar tu dinero de forma inteligente.",
    images: ["https://monopolombiano.com/og-image.jpg"],
  },
};

const page = async () => {
  const blogs = await getBlogsByCategory("Finanzas Personales");
  const featuredBlog = blogs.length > 0 ? blogs[0] : undefined;

  return (
    <>
      <JsonLd
        data={buildCollectionPageJsonLd({
          name: "Finanzas Personales en Colombia",
          description:
            "Guías prácticas de ahorro, presupuesto, inversión, créditos, vivienda y educación financiera para Colombia.",
          path: "/finanzas-personales",
          items: buildArticleCollectionItems(blogs, "finanzas-personales"),
        })}
      />
      <div className="container mx-auto flex flex-col gap-16">
        <h1 className="text-center font-agrandir text-secondary font-bold text-2xl lg:text-4xl 2xl:text-6xl">
          Finanzas Personales
        </h1>
        <p className="text-center font-canva-sans text-tertiary text-lg lg:text-lg 2xl:text-3xl">
          Aprende todo lo que necesitas para mejorar tu bienestar financiero.
          Descubre estrategias prácticas de ahorro y presupuesto, cómo invertir
          tu dinero de forma segura, y cómo manejar tus deudas y créditos sin
          afectar tu tranquilidad económica. También encontrarás guías sobre
          cómo comprar vivienda en Colombia, administrar tus finanzas en pareja
          y tomar decisiones más inteligentes con tu dinero.
          <br />
          <br />
          <span className="font-bold">Temas principales: </span> ahorro,
          inversión, créditos, vivienda, finanzas en pareja y educación
          financiera.
        </p>
        <ArticleShowcase blogs={blogs} indexes={[0, 4]} />
        <ArticleList
          category="Finanzas Personales"
          indexes={[4, 7]}
          blogs={blogs}
        />
        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />
        {featuredBlog && <ArticleHome blog={featuredBlog} />}
        <CategoryHubConversionSection sectionPath="finanzas-personales" />
        <ArticleShowcase blogs={blogs} indexes={[7, 11]} />
        <AdBanner
          dataAdFormat="auto"
          dataFullWidthResponsive={true}
          dataAdSlot="7506188604"
        />
        <ArticleList
          category="Finanzas Personales"
          indexes={[11, 20]}
          blogs={blogs}
        />
      </div>
    </>
  );
};

export default page;
