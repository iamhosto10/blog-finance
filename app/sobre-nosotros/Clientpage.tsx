"use client";

import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/gtag";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Megaphone,
} from "lucide-react";
import gerardoPhoto from "@/public/assets/aboutUs/gerardo.jpg";
import luisaPhoto from "@/public/assets/aboutUs/luisa.jpg";

const CONTACT_REASONS = [
  "Consulta general",
  "Asesoría 1-a-1 o Plantillas PRO",
  "Alianzas, afiliados o pauta B2B",
  "Prensa o corrección editorial",
] as const;

const Clientpage = () => {
  const [form, setForm] = useState({
    motivo: CONTACT_REASONS[0] as string,
    nombre: "",
    apellido: "",
    correo: "",
    mensaje: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleanedNombre = form.nombre.trim();
    const cleanedApellido = form.apellido.trim();
    const cleanedCorreo = form.correo.trim();
    const cleanedMensaje = form.mensaje.trim();

    if (!cleanedNombre || !cleanedApellido || !cleanedCorreo || !cleanedMensaje) {
      setStatus("error");
      setFeedback("Por favor completa todos los campos antes de enviar.");
      return;
    }

    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          motivo: form.motivo,
          nombre: cleanedNombre,
          apellido: cleanedApellido,
          correo: cleanedCorreo,
          mensaje: cleanedMensaje,
        }),
      });

      const data = await res.json();

      if (res.ok && data.ok) {
        setStatus("success");
        setFeedback(
          "¡Mensaje enviado! Te responderemos muy pronto al correo registrado.",
        );
        trackEvent("contact_form_submit", {
          reason: form.motivo,
          source: "sobre_nosotros",
        });
        setForm({
          motivo: CONTACT_REASONS[0],
          nombre: "",
          apellido: "",
          correo: "",
          mensaje: "",
        });
      } else {
        setStatus("error");
        setFeedback(data.error || "No pudimos enviar el formulario. Intenta nuevamente.");
      }
    } catch {
      setStatus("error");
      setFeedback("Error de conexión. Inténtalo nuevamente en unos segundos.");
    }
  }

  return (
    <div className="container mx-auto flex flex-col gap-16">
      <h1 className="text-center font-agrandir text-secondary font-bold text-3xl lg:text-5xl 2xl:text-6xl">
        Sobre Nosotros
      </h1>

      <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-center content-center">
        <div className="flex flex-col gap-10 text-center lg:text-left">
          <h2 className="font-agrandir text-tertiary font-bold text-2xl md:text-3xl lg:text-4xl xl:text-5xl">
            Gerardo Ramirez
          </h2>
          <p className="font-canva-sans text-tertiary text-lg md:text-xl text-justify ">
            Ingeniero de sistemas con especialización en desarrollo front-end
            para aplicaciones móviles y web. Experto en programación orientada a
            objetos, principios SOLID y Clean Code. Amplios conocimientos en
            HTML, CSS, JavaScript,TypeScript, React Native y React.js.
            Experiencia en desarrollo de backend con Node.js y MongoDB.
            Especializado en el sector del comercio electrónico minorista, con
            énfasis en SEO y diseño de interfaces. También tengo conocimientos
            en el sector de criptomonedas creando una aplicación móvil de
            intercambio de monedas con React Native.
          </p>
        </div>
        <Image
          src={gerardoPhoto}
          alt="Gerardo Ramirez"
          sizes="(min-width: 768px) 375px, 305px"
          className="h-[375px] w-[305px] md:h-[461px] md:w-[375px] rounded-2xl mx-auto object-cover"
        />
      </div>

      <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-center content-center">
        <div className="flex flex-col gap-10 text-center lg:text-left">
          <h2 className="font-agrandir text-tertiary font-bold text-2xl md:text-3xl lg:text-4xl xl:text-5xl">
            Luisa Vargas
          </h2>
          <p className="font-canva-sans text-tertiary text-lg md:text-xl text-justify ">
            Soy profesional en Administración de Empresas con experiencia en
            diversas áreas como nómina, logística y creacion de contenido.
            Experiencia como la de nomina, me ha ayudado a entender el tema
            financiero laboral. En logistica me ayuda a entender temas como
            estrategias en cada ambito para lograr sinergia y eficiencia. En
            creacion de contenido me permite estar al tanto de las tendencias
            mas recientes y revisarlas con mi conocimiento financiero para
            aplicarlo de manera segura y eficiente en las finanzas personales.
          </p>
        </div>
        <Image
          src={luisaPhoto}
          alt="Luisa Vargas"
          sizes="(min-width: 768px) 375px, 305px"
          className="h-[375px] w-[305px] md:h-[461px] md:w-[375px] rounded-2xl mx-auto object-cover"
        />
      </div>

      {/* Accesos rápidos según intención del visitante */}
      <section
        aria-labelledby="about-routing-title"
        className="rounded-3xl border border-secondary/20 bg-primary-foreground p-6 md:p-8 flex flex-col gap-6"
      >
        <div className="space-y-1 text-center md:text-left">
          <h2
            id="about-routing-title"
            className="font-agrandir font-bold text-2xl md:text-3xl text-secondary"
          >
            ¿Cómo podemos ayudarte hoy?
          </h2>
          <p className="font-canva-sans text-sm md:text-base text-tertiary/90">
            Elige el camino más rápido según lo que necesitas antes de escribirnos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/recursos?producto=diagnostico-financiero-1a1#diagnostico-financiero-1a1"
            onClick={() =>
              trackEvent("about_cta_click", {
                target: "recursos_1a1",
                location: "sobre_nosotros",
              })
            }
            className="rounded-2xl border border-secondary/15 bg-white p-5 flex flex-col justify-between gap-4 hover:border-secondary/40 hover:shadow-sm transition-all"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
                <CalendarCheck className="size-4" aria-hidden="true" />
                Para tus finanzas
              </span>
              <h3 className="font-agrandir font-bold text-lg text-tertiary">
                Asesoría 1-a-1 y Plantillas PRO
              </h3>
              <p className="font-canva-sans text-sm text-tertiary/85">
                Ordena tus deudas, cuentas de alto rendimiento, 4x1000 o compra de vivienda con herramientas listas para usar.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary">
              Ir a /recursos
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/anunciate"
            onClick={() =>
              trackEvent("about_cta_click", {
                target: "anunciate_b2b",
                location: "sobre_nosotros",
              })
            }
            className="rounded-2xl border border-secondary/15 bg-white p-5 flex flex-col justify-between gap-4 hover:border-secondary/40 hover:shadow-sm transition-all"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
                <Megaphone className="size-4" aria-hidden="true" />
                Marcas y Fintechs
              </span>
              <h3 className="font-agrandir font-bold text-lg text-tertiary">
                Pauta, Patrocinios y Afiliados
              </h3>
              <p className="font-canva-sans text-sm text-tertiary/85">
                Consulta formatos de visibilidad en nuestras 15 calculadoras, artículos patrocinados y alianzas CPA en Colombia.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary">
              Ver Media Kit /anunciate
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/guias"
            onClick={() =>
              trackEvent("about_cta_click", {
                target: "guias_gratis",
                location: "sobre_nosotros",
              })
            }
            className="rounded-2xl border border-secondary/15 bg-white p-5 flex flex-col justify-between gap-4 hover:border-secondary/40 hover:shadow-sm transition-all"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold uppercase tracking-wide text-secondary">
                <Compass className="size-4" aria-hidden="true" />
                Explora gratis
              </span>
              <h3 className="font-agrandir font-bold text-lg text-tertiary">
                Guías por Meta Financiera
              </h3>
              <p className="font-canva-sans text-sm text-tertiary/85">
                Accede gratis a nuestras calculadoras colombianas y plantillas descargables organizadas según tu meta.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-agrandir font-bold text-secondary">
              Ver /guias
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      <div className="flex items-start justify-center py-8 px-4 bg-white rounded-3xl border border-secondary/15 shadow-sm">
        <div className="w-full max-w-3xl">
          <h2 className="text-3xl sm:text-4xl font-bold font-agrandir text-tertiary text-center mb-8">
            Contáctanos
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <label htmlFor="contact-motivo" className="flex flex-col text-sm">
              <span className="mb-2 font-bold font-agrandir text-tertiary">
                Motivo de contacto
              </span>
              <select
                id="contact-motivo"
                name="motivo"
                value={form.motivo}
                onChange={handleChange}
                disabled={status === "loading"}
                className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-tertiary focus:outline-none focus:ring-2 focus:ring-secondary/30"
              >
                {CONTACT_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label htmlFor="contact-nombre" className="flex flex-col text-sm">
                <span className="mb-2 font-bold font-agrandir text-tertiary">
                  Nombre
                </span>
                <input
                  id="contact-nombre"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder="Juan"
                  disabled={status === "loading"}
                  className="rounded-lg border border-gray-200 px-4 py-3 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30"
                  type="text"
                  required
                />
              </label>

              <label htmlFor="contact-apellido" className="flex flex-col text-sm">
                <span className="mb-2 font-bold font-agrandir text-tertiary">
                  Apellido
                </span>
                <input
                  id="contact-apellido"
                  name="apellido"
                  value={form.apellido}
                  onChange={handleChange}
                  placeholder="Perez"
                  disabled={status === "loading"}
                  className="rounded-lg border border-gray-200 px-4 py-3 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30"
                  type="text"
                  required
                />
              </label>
            </div>

            <label htmlFor="contact-correo" className="flex flex-col text-sm">
              <span className="mb-2 font-bold font-agrandir text-tertiary">
                Correo
              </span>
              <input
                id="contact-correo"
                name="correo"
                value={form.correo}
                onChange={handleChange}
                placeholder="email@ejemplo.com"
                disabled={status === "loading"}
                className="rounded-lg border border-gray-200 px-4 py-3 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 w-full"
                type="email"
                required
              />
            </label>

            <label htmlFor="contact-mensaje" className="flex flex-col text-sm">
              <span className="mb-2 font-bold font-agrandir text-tertiary">
                Tu mensaje
              </span>
              <textarea
                id="contact-mensaje"
                name="mensaje"
                value={form.mensaje}
                onChange={handleChange}
                placeholder="Cuéntanos en qué te podemos ayudar"
                rows={6}
                disabled={status === "loading"}
                className="rounded-lg border border-gray-200 px-4 py-3 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-secondary/30 w-full resize-vertical"
                required
              />
            </label>

            {feedback && (
              <div
                role={status === "error" ? "alert" : "status"}
                className={`rounded-xl p-4 text-sm font-canva-sans flex items-center gap-2 ${
                  status === "success"
                    ? "bg-primary-foreground text-secondary border border-secondary/30 font-semibold"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                {status === "success" && (
                  <CheckCircle2 className="size-4 shrink-0 text-secondary" aria-hidden="true" />
                )}
                <span>{feedback}</span>
              </div>
            )}

            <div>
              <Button
                type="submit"
                disabled={status === "loading"}
                className="w-full cursor-pointer"
              >
                {status === "loading" ? "Enviando..." : "Enviar"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Clientpage;
