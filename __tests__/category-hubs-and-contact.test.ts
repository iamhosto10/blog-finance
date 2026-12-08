import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  buildArticleCollectionItems,
  CATEGORY_HUB_CONFIGS,
  getCategoryHubConfig,
} from "../lib/categoryHubs";
import { resolveLeadMagnetForSource } from "../lib/emails";
import { getLeadMagnetBySlug } from "../lib/leadMagnets";
import { findRecursoById } from "../lib/recursos";
import type { ArticleSectionPath } from "../lib/articleCta";
import type { Blog } from "../lib/interface";

const mockSend = vi.fn().mockResolvedValue({ data: { id: "email-test-id" }, error: null });

vi.mock("resend", () => ({
  Resend: class {
    emails = {
      send: mockSend,
    };
  },
}));

import { POST as postContact } from "../app/api/contact/route";

describe("Hubs principales de categoría (lib/categoryHubs)", () => {
  const sections: ArticleSectionPath[] = [
    "economia-hoy",
    "finanzas-personales",
    "tips-financieros",
  ];

  it("cubre las 3 secciones principales con 6 subcategorías, 3 calculadoras, lead magnet y oferta PRO válidos", () => {
    for (const section of sections) {
      const config = getCategoryHubConfig(section);
      expect(config).toBe(CATEGORY_HUB_CONFIGS[section]);
      expect(config.subcategories).toHaveLength(6);
      for (const sub of config.subcategories) {
        expect(sub.href.startsWith(`/${section}/`)).toBe(true);
      }
      expect(config.recommendedCalculators).toHaveLength(3);
      for (const calc of config.recommendedCalculators) {
        expect(calc.href.startsWith("/calculadoras")).toBe(true);
      }
      expect(getLeadMagnetBySlug(config.leadMagnetSlug)).toBeDefined();
      expect(resolveLeadMagnetForSource(config.subscribeSource).leadMagnet.slug).toBe(
        config.leadMagnetSlug,
      );
      expect(findRecursoById(config.proProductId)).toBeDefined();
    }
  });

  it("construye elementos ItemList válidos con buildArticleCollectionItems y omite posts sin slug", () => {
    const sampleBlogs = [
      {
        title: "Cómo elegir",
        focusTitle: "CDT",
        continueTitle: "en Colombia",
        slug: { current: "como-elegir-cdt" },
        excerpt: "Comparativa de tasas EA.",
        categories: [{ _id: "1", title: "Tasas de interés", slug: { current: "tasas-de-interes" } }],
      },
      {
        title: "Sin slug",
        slug: { current: "" },
      },
    ] as unknown as Blog[];

    const items = buildArticleCollectionItems(sampleBlogs, "economia-hoy");
    expect(items).toHaveLength(1);
    expect(items[0]).toEqual({
      name: "Cómo elegir cdt en colombia",
      url: "/tasas-de-interes/como-elegir-cdt",
      description: "Comparativa de tasas EA.",
    });
    expect(buildArticleCollectionItems(undefined, "economia-hoy")).toEqual([]);
  });
});

describe("API /api/contact", () => {
  beforeEach(() => {
    mockSend.mockClear();
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.EMAIL_TO = "equipo@monopolombiano.com";
  });

  it("rechaza solicitudes con campos faltantes o correo inválido", async () => {
    const missingReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: "Ana", apellido: "", correo: "ana@test.com", mensaje: "Hola" }),
    });
    const missingRes = await postContact(missingReq);
    expect(missingRes.status).toBe(400);

    const invalidEmailReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: "Ana",
        apellido: "Gómez",
        correo: "correo-invalido",
        mensaje: "Consulta",
      }),
    });
    const invalidEmailRes = await postContact(invalidEmailReq);
    expect(invalidEmailRes.status).toBe(400);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it("envía el correo con motivo sanitizado e intenta responder con ok: true", async () => {
    const validReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        motivo: "Alianzas, afiliados o pauta B2B",
        nombre: "Carlos",
        apellido: "Pérez",
        correo: "carlos@fintech.co",
        mensaje: "Queremos pautar en la calculadora de rentabilidad <script>",
      }),
    });

    const res = await postContact(validReq);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(mockSend).toHaveBeenCalledTimes(1);
    const payload = mockSend.mock.calls[0][0];
    expect(payload.subject).toContain("Alianzas, afiliados o pauta B2B");
    expect(payload.replyTo).toBe("carlos@fintech.co");
    expect(payload.html).toContain("&lt;script&gt;");
  });
});
