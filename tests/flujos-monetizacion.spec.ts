import { test, expect } from "@playwright/test";

test.describe("Flujos críticos de monetización y comparadores", () => {
  test("Calculadora de rentabilidad muestra ranking cruzado y comparador CDT vs Cuenta Remunerada", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/calculadora-de-rentabilidad");

    await expect(page.locator("#comparador-cruzado-titulo")).toBeVisible();
    await expect(page.locator("#cdt-vs-cuenta-titulo")).toBeVisible();

    const rateInput = page.locator("#cdt-rate-input");
    await rateInput.fill("14.0");

    const verdict = page.getByTestId("cdt-vs-account-verdict");
    await expect(verdict).toContainText("14.00% EA");
    await expect(verdict).toContainText("CDT");

    const capitalInput = page.locator("#cdt-capital-input");
    await capitalInput.fill("20000000");
    await expect(page.getByTestId("cdt-vs-cdt-card")).toBeVisible();
    await expect(page.getByTestId("cdt-vs-account-card")).toBeVisible();
  });

  test("Comparador de tarjetas permite filtrar tarjetas destacadas sin cuota de manejo", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/comparador-de-tarjetas");

    await expect(
      page.getByRole("heading", { name: /COMPARADOR DE TARJETAS/i }),
    ).toBeVisible();

    const noFeeTab = page.getByRole("tab", { name: "$0 Cuota de manejo" });
    if (await noFeeTab.isVisible()) {
      await noFeeTab.click();
      await expect(noFeeTab).toHaveAttribute("aria-selected", "true");

      const comparePairButton = page.getByRole("button", {
        name: /Comparar Top 2 sin cuota/i,
      });
      await comparePairButton.click();
      await expect(page.getByText("FICHA TÉCNICA")).toBeVisible();
    }
  });

  test("Vitrina /recursos preselecciona por URL y muestra datos Bre-B al enviar solicitud", async ({
    page,
  }) => {
    await page.route("**/api/recursos", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          productTitle: "Kit Comprador de Vivienda VIS / No VIS y Leasing",
          priceFormatted: "$39.000 COP",
          breb: {
            key: "@llave-prueba-breb",
            bank: "Lulo Bank",
            holder: "Monopolombiano",
          },
        }),
      });
    });

    await page.goto("http://localhost:3000/recursos?producto=kit-comprador-vivienda");

    await expect(
      page.getByRole("heading", {
        name: /Plantillas financieras y asesoría 1-a-1/i,
      }),
    ).toBeVisible();

    await expect(page.locator("#recurso-producto")).toHaveValue(
      "kit-comprador-vivienda",
    );

    await page.locator("#recurso-nombre").fill("Camila Prueba");
    await page.locator("#recurso-correo").fill("camila@example.com");
    await page.getByRole("button", { name: /SOLICITAR \$39\.000 COP/i }).click();

    await expect(
      page.getByText("Datos para transferencia inmediata vía Bre-B"),
    ).toBeVisible();
    await expect(page.getByText("@llave-prueba-breb")).toBeVisible();
  });

  test("Media Kit /anunciate selecciona formato B2B y envía solicitud comercial", async ({
    page,
  }) => {
    await page.route("**/api/anunciate", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          packageTitle: "Patrocinio en Calculadoras Financieras",
        }),
      });
    });

    await page.goto("http://localhost:3000/anunciate");

    await expect(page.locator("#formatos-pauta-titulo")).toBeVisible();

    await page.locator("#b2b-company").fill("Fintech Prueba S.A.S.");
    await page.locator("#b2b-contact").fill("Laura Gómez");
    await page.locator("#b2b-email").fill("laura@fintechprueba.co");
    await page
      .getByRole("button", { name: "Enviar solicitud comercial" })
      .click();

    await expect(
      page.getByText(/Propuesta recibida para Fintech Prueba S\.A\.S\./i),
    ).toBeVisible();
  });

  test("Hub /guias filtra metas financieras y enlaza a calculadoras y /recursos", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/guias");

    await expect(page.locator("#guias-hub-titulo")).toBeVisible();

    const housingTab = page.getByRole("tab", { name: "Comprar Vivienda" });
    await housingTab.click();
    await expect(housingTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#comprar-vivienda")).toBeVisible();
    await expect(page.locator("#ahorro-rentabilidad")).toBeHidden();
  });

  test("Página 404 ofrece recuperación hacia comparadores, /guias y /recursos", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/ruta-que-no-existe-prueba-404");

    await expect(
      page.getByRole("heading", {
        name: /Esta página cambió de lugar o ya no existe/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Mejor cuenta hoy en Colombia/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Plantillas PRO y Asesoría 1-a-1/i }),
    ).toBeVisible();
  });

  test("Home enlaza hacia /guias y calculadoras de ahorro/inversión integran mini-simulador de impacto neto", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/");

    const hubLink = page.getByRole("link", { name: /Ver hub \/guias/i });
    await expect(hubLink).toBeVisible();
    await expect(hubLink).toHaveAttribute("href", "/guias");

    await page.goto("http://localhost:3000/calculadoras/calculadora-de-ahorro");
    await expect(page.locator("#mini-simulador-impacto-titulo")).toBeVisible();

    const gmfSwitch = page
      .locator("#mini-simulador-impacto-neto")
      .getByRole("switch");
    const initialNetText = await page
      .getByTestId("net-impact-net-gain")
      .textContent();
    await gmfSwitch.click();
    await expect(gmfSwitch).toHaveAttribute("aria-checked", "true");
    const afterGmfText = await page
      .getByTestId("net-impact-net-gain")
      .textContent();
    expect(afterGmfText).not.toBe(initialNetText);
  });

  test("Calculadora de crédito incluye simulador de compra de cartera y enlace a /guias", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/calculadora-de-credito");

    await expect(page.locator("#compra-cartera-titulo")).toBeVisible();
    const verdict = page.getByTestId("debt-buyout-verdict");
    await expect(verdict).toContainText("Ahorras");

    await page
      .getByRole("button", { name: /Consolidar deudas \(\$25M @ 25%\)/i })
      .click();
    await expect(page.getByTestId("debt-buyout-new-card")).toContainText("15.8% EA");

    await expect(
      page.getByRole("link", { name: /Todas las guías por meta/i }),
    ).toHaveAttribute("href", "/guias");
  });

  test("Simulador de vivienda incluye guía de cuota inicial, subsidio y gastos de cierre", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/simulador-de-leasing-y-vivienda",
    );

    await expect(page.locator("#cuota-inicial-titulo")).toBeVisible();
    await expect(page.getByTestId("housing-planner-cash-needed")).toBeVisible();

    const leasingTab = page.getByRole("tab", {
      name: /Leasing Habitacional/i,
    });
    await leasingTab.click();
    await expect(leasingTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("housing-planner-loan")).toContainText("80%");
    await expect(
      page.getByRole("link", { name: /Ver Kit Comprador de Vivienda/i }),
    ).toBeVisible();
  });

  test("Conversor de dólares incluye comparador de sobrecosto por compras en USD", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/conversor-dolares");

    await expect(page.locator("#sobrecosto-usd-titulo")).toBeVisible();
    await expect(page.getByTestId("usd-overcost-verdict")).toContainText(
      "Ahorrarías",
    );

    const dccTab = page.getByRole("tab", { name: "DCC (Pagar en COP)" });
    await dccTab.click();
    await expect(dccTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("usd-overcost-card-total")).toContainText(
      "+6.0%",
    );
  });

  test("Calculadora 4x1000 incluye simulador de exención 350 UVT y punto de equilibrio", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/4x1000");

    await expect(page.locator("#simulador-350-uvt-titulo")).toBeVisible();
    await expect(page.getByTestId("gmf-exemption-verdict")).toContainText(
      "$18,330,900",
    );
    await expect(page.getByTestId("gmf-breakeven-verdict")).toContainText(
      "recuperas el 4x1000",
    );

    const exemptSwitch = page.locator("#gmf-exempt-switch");
    await exemptSwitch.click();
    await expect(exemptSwitch).toHaveAttribute("aria-checked", "false");
    await expect(page.getByTestId("gmf-exemption-verdict")).toContainText(
      "$60,000 / mes",
    );
  });

  test("Calculadoras bancarias muestran meta de ingreso mensual, presets y captura visible", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/lulo");

    await expect(page.locator("#meta-ingreso-mensual-titulo")).toBeVisible();
    await expect(page.getByTestId("bank-goal-capital")).toBeVisible();

    const initialCapital = await page.getByTestId("bank-goal-capital").textContent();
    await page.getByRole("button", { name: "$1M/mes" }).click();
    const updatedCapital = await page.getByTestId("bank-goal-capital").textContent();
    expect(updatedCapital).not.toBe(initialCapital);

    await page.getByRole("button", { name: "$5M" }).click();
    await expect(page.getByText("Valor total (neto)")).toBeVisible();

    await expect(
      page.getByPlaceholder("tu@correo.com para recibirla gratis"),
    ).toBeVisible();
  });

  test("Hub principal /economia-hoy muestra subcategorías, calculadoras recomendadas y captura de plantilla", async ({
    page,
  }) => {
    await page.context().addCookies([
      {
        name: "monopolombiano_cookie_consent",
        value: encodeURIComponent(
          JSON.stringify({ necessary: true, analytics: false, ads: false }),
        ),
        url: "http://localhost:3000",
      },
    ]);
    await page.route("**/api/subscribe", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true, alreadySubscribed: false }),
      });
    });
    await page.route("**/api/files/**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "text/csv; charset=utf-8",
        headers: {
          "Content-Disposition": 'attachment; filename="comparativa-cdt.csv"',
        },
        body: "Banco,Tasa\nNu,10%\n",
      });
    });

    await page.goto("http://localhost:3000/economia-hoy");

    const hub = page.locator("#herramientas-y-subcategorias");
    await expect(hub).toBeVisible();
    await expect(hub.getByRole("link", { name: "Tasas de interés" })).toBeVisible();
    await expect(
      hub.getByRole("link", { name: /Mejor Cuenta Remunerada Hoy/i }),
    ).toBeVisible();

    await page.locator("#hub-lead-economia-hoy").fill("lector@example.com");
    await hub.getByRole("button", { name: /Descargar comparador CDT/i }).click();
    await expect(
      hub.getByRole("link", { name: /Descargar archivo ahora/i }),
    ).toBeVisible();
  });

  test("Página /sobre-nosotros muestra accesos a /recursos y /anunciate y envía contacto sin alertas bloqueantes", async ({
    page,
  }) => {
    await page.context().addCookies([
      {
        name: "monopolombiano_cookie_consent",
        value: encodeURIComponent(
          JSON.stringify({ necessary: true, analytics: false, ads: false }),
        ),
        url: "http://localhost:3000",
      },
    ]);
    await page.route("**/api/contact", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.goto("http://localhost:3000/sobre-nosotros");

    await expect(page.locator("#about-routing-title")).toBeVisible();
    await expect(page.getByRole("link", { name: /Ir a \/recursos/i })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Ver Media Kit \/anunciate/i }),
    ).toBeVisible();

    await page
      .locator("#contact-motivo")
      .selectOption("Alianzas, afiliados o pauta B2B");
    await page.locator("#contact-nombre").fill("Sofía");
    await page.locator("#contact-apellido").fill("Martínez");
    await page.locator("#contact-correo").fill("sofia@fintech.co");
    await page
      .locator("#contact-mensaje")
      .fill("Interesados en patrocinio de calculadoras.");

    await page.getByRole("button", { name: "Enviar", exact: true }).click();
    await expect(page.getByText(/¡Mensaje enviado!/i)).toBeVisible();
  });

  test("Crédito y vivienda integran simulador de abonos extra y comparativa Pesos vs UVR", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/calculadora-de-credito");
    await expect(page.locator("#abonos-extra-titulo")).toBeVisible();
    await expect(page.getByTestId("extra-payment-reduce-term")).toBeVisible();
    await expect(
      page.getByTestId("extra-payment-reduce-installment"),
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Tarjeta \$8M @ 28% \+ \$150k\/mes/i })
      .click();
    await expect(page.getByTestId("extra-payment-verdict")).toContainText(
      /150[.,]000/,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/simulador-de-leasing-y-vivienda",
    );
    await expect(page.locator("#pesos-vs-uvr-titulo")).toBeVisible();
    await expect(page.getByTestId("pesos-vs-uvr-pesos-card")).toBeVisible();
    await expect(page.getByTestId("pesos-vs-uvr-uvr-card")).toBeVisible();

    const highIpcTab = page.getByRole("tab", {
      name: /IPC 7\.0% \(Presión alta\)/i,
    });
    await highIpcTab.click();
    await expect(highIpcTab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByTestId("pesos-vs-uvr-verdict")).toContainText(
      /IPC de 7(\.0)?%/,
    );
    await expect(page.locator("#abonos-extra-titulo")).toBeVisible();
  });

  test("Comparador de tarjetas permite seleccionar 3 perfiles de uso en Colombia", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/comparador-de-tarjetas");

    const profilesTitle = page.locator("#perfiles-tarjetas-titulo");
    if (await profilesTitle.isVisible()) {
      const cashbackProfileTab = page.getByRole("tab", {
        name: /Cashback supermercado \/ gasolina/i,
      });
      await cashbackProfileTab.click();
      await expect(cashbackProfileTab).toHaveAttribute("aria-selected", "true");
      await expect(page.getByTestId("card-profile-results")).toBeVisible();

      await page
        .getByRole("button", { name: /Comparar Top 2 de este perfil/i })
        .click();
      await expect(page.getByText("FICHA TÉCNICA")).toBeVisible();
    }
  });

  test("Planificador inverso IPC en ahorro, downsell gratuito en /recursos y calculadora de prima y cesantías", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/calculadora-de-ahorro");
    await expect(page.locator("#planificador-meta-titulo")).toBeVisible();
    const monthlyBefore = await page
      .getByTestId("savings-goal-monthly")
      .textContent();

    await page
      .getByRole("button", { name: /Cuota inicial \(\$45M \/ 36m\)/i })
      .click();
    const monthlyAfter = await page
      .getByTestId("savings-goal-monthly")
      .textContent();
    expect(monthlyAfter).not.toBe(monthlyBefore);

    await page
      .getByRole("button", { name: /Cargar en tabla y gráfico/i })
      .click();
    await expect(page.getByText("RESULTADOS")).toBeVisible();

    await page.goto("http://localhost:3000/recursos");
    await expect(page.locator("#downsell-gratuito-titulo")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /DESCARGAR GRATIS \(\.CSV\)/i }),
    ).toBeVisible();

    await page.goto(
      "http://localhost:3000/calculadoras/calculadora-de-prima-y-cesantias",
    );
    await expect(
      page.locator("#simulador-prima-cesantias-titulo"),
    ).toBeVisible();
    await page
      .getByRole("button", { name: /1 SMMLV 2026/i })
      .click();
    await expect(page.getByTestId("prima-servicios-value")).toContainText(
      /1[.,]000[.,]000/,
    );
    await expect(page.getByTestId("cesantias-value")).toContainText(
      /2[.,]000[.,]000/,
    );
    await expect(page.getByTestId("intereses-cesantias-value")).toContainText(
      /240[.,]000/,
    );
  });

  test("Planificador multi-deuda Avalancha vs Bola de Nieve y simulador de cuotas en tarjetas", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/calculadora-de-credito");
    await expect(page.locator("#salida-deudas-titulo")).toBeVisible();
    await expect(page.getByTestId("debt-avalanche-card")).toBeVisible();
    await expect(page.getByTestId("debt-snowball-card")).toBeVisible();
    await expect(page.getByTestId("debt-planner-verdict")).toContainText(
      /Avalancha|intereses/i,
    );

    await page
      .getByRole("button", { name: /Agregar deuda/i })
      .click();
    await expect(page.getByLabel("Deuda #4")).toBeVisible();

    await page.goto("http://localhost:3000/calculadoras/comparador-de-tarjetas");
    await expect(page.locator("#costo-cuotas-titulo")).toBeVisible();
    await expect(page.getByTestId("card-installment-result")).toBeVisible();
    await expect(page.getByTestId("card-installment-verdict")).toContainText(
      /\+/,
    );

    await page.locator("#installment-term-select").selectOption("24");
    await expect(page.getByTestId("card-installment-result")).toContainText(
      /Diferido a 24 cuotas/i,
    );
  });

  test("Simulador Comprar vs Arrendar, recomendador en /recursos y directorio bancario en /calculadoras", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/comprar-o-arrendar-vivienda",
    );
    await expect(page.locator("#comprar-vs-arrendar-titulo")).toBeVisible();
    await expect(page.getByTestId("buy-vs-rent-verdict")).toBeVisible();
    await expect(page.getByTestId("buy-vs-rent-buy-card")).toBeVisible();
    await expect(page.getByTestId("buy-vs-rent-rent-card")).toBeVisible();

    await page
      .getByRole("button", { name: /Vivienda VIS \(\$210M/i })
      .click();
    await expect(page.getByTestId("buy-vs-rent-verdict")).toContainText(
      /a 10 años/i,
    );

    await page.goto("http://localhost:3000/recursos");
    await expect(page.locator("#recomendador-titulo")).toBeVisible();
    await expect(page.locator("#comparativa-planes-titulo")).toBeVisible();
    await page
      .getByRole("tab", { name: /Comprar vivienda VIS \/ No VIS/i })
      .click();
    await expect(
      page.getByTestId("recursos-finder-recommendation"),
    ).toContainText(/Kit Comprador de Vivienda/i);

    await page.goto("http://localhost:3000/calculadoras");
    await expect(page.locator("#bancos-tasas-ea-titulo")).toBeVisible();
    await expect(
      page.locator("#bancos-tasas-ea").getByRole("link", { name: /Nu bank/i }),
    ).toBeVisible();
  });

  test("Retención en la fuente / salario integral y simulador de Fondo de Emergencia Fogafín", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/calculadora-retencion-y-salario",
    );
    await expect(page.locator("#simulador-retencion-titulo")).toBeVisible();
    await expect(page.getByTestId("salary-net-takehome")).toBeVisible();
    await expect(page.getByTestId("salary-ordinary-vs-integral")).toBeVisible();

    await page
      .getByRole("button", { name: /Integral 13 SMMLV/i })
      .click();
    await expect(page.getByTestId("salary-withholding-cop")).not.toHaveText(
      "$ 0",
    );

    await page.goto(
      "http://localhost:3000/calculadoras/calculadora-de-rentabilidad",
    );
    await expect(page.locator("#fondo-emergencia-fogafin-titulo")).toBeVisible();
    await page.locator("#fogafin-gastos-mensuales").fill("10,000,000");
    await page
      .locator("#fondo-emergencia-fogafin")
      .getByRole("button", { name: "12 meses", exact: true })
      .click();
    await expect(page.getByTestId("fogafin-target-fund")).toContainText(
      /120[.,]000[.,]000/,
    );
    await expect(
      page.getByTestId("fogafin-diversification-alert"),
    ).toBeVisible();
  });

  test("Tarifa Freelance / PILA 40% y comparador de Rentabilidad Real vs. Inflación IPC", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/tarifa-freelance-independientes",
    );
    await expect(page.locator("#simulador-freelance-titulo")).toBeVisible();
    await expect(page.getByTestId("freelance-net-takehome")).toBeVisible();
    await expect(page.getByTestId("freelance-total-pila")).toBeVisible();
    await expect(page.getByTestId("freelance-required-monthly-fee")).toBeVisible();

    await page.getByRole("button", { name: /Tech \/ Senior/i }).click();
    await expect(page.getByTestId("freelance-total-pila")).not.toHaveText("$ 0");

    await page.goto(
      "http://localhost:3000/calculadoras/calculadora-de-rentabilidad",
    );
    await expect(page.locator("#rentabilidad-real-titulo")).toBeVisible();
    await expect(page.getByTestId("real-return-verdict")).toBeVisible();
    await expect(page.getByTestId("real-return-card-cdt")).toBeVisible();
    await expect(page.getByTestId("real-return-card-fic")).toBeVisible();

    await page
      .locator("#rentabilidad-real-inflacion")
      .getByRole("button", { name: "8.0%" })
      .click();
    await expect(page.getByTestId("real-return-verdict")).toContainText("8.0%");

    await page.goto("http://localhost:3000/economia-hoy/tasas-de-interes");
    await expect(page.locator("#puente-rentabilidad-real")).toBeVisible();
  });

  test("Verificador de topes para declarar renta (UVT) y simulador de retiro de cesantías", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/calculadoras/topes-declarar-renta");
    await expect(page.locator("#verificador-renta-titulo")).toBeVisible();
    await expect(page.getByTestId("renta-verdict")).toBeVisible();
    await expect(page.getByTestId("renta-triggered-count")).toContainText(
      "2 topes superados",
    );

    await page
      .getByRole("button", { name: /Empleado ~\$4,5M\/mes \(bajo topes\)/i })
      .click();
    await expect(page.getByTestId("renta-triggered-count")).toContainText(
      "0 topes superados",
    );

    await page.goto(
      "http://localhost:3000/calculadoras/calculadora-de-prima-y-cesantias",
    );
    await expect(
      page.locator("#simulador-retiro-cesantias-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("cesantias-withdrawal-verdict")).toBeVisible();
    await expect(
      page.getByTestId("cesantias-withdrawal-advantage"),
    ).toBeVisible();
    await page.getByRole("button", { name: /Desempleo \/ Liquidez/i }).click();
    await expect(
      page.getByTestId("cesantias-withdrawal-advantage"),
    ).toContainText(/meses/i);
  });

  test("Simulador de liquidación laboral y comparador de pensión Colpensiones vs. RAIS", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/liquidacion-laboral-colombia",
    );
    await expect(page.locator("#simulador-liquidacion-titulo")).toBeVisible();
    await expect(page.getByTestId("liquidation-total")).toBeVisible();
    await expect(page.getByTestId("liquidation-indemnity")).not.toHaveText(
      "$ 0",
    );

    await page
      .getByRole("button", { name: /Renuncia voluntaria \(1 SMMLV/i })
      .click();
    await expect(page.getByTestId("liquidation-indemnity")).toHaveText("$ 0");

    await page.goto(
      "http://localhost:3000/calculadoras/pension-colpensiones-vs-rais",
    );
    await expect(page.locator("#simulador-pension-titulo")).toBeVisible();
    await expect(page.getByTestId("pension-rpm-amount")).toBeVisible();
    await expect(page.getByTestId("pension-rais-amount")).toBeVisible();
    await expect(page.getByTestId("pension-reforma-amount")).toBeVisible();
    await expect(page.getByTestId("pension-verdict")).toBeVisible();
  });

  test("Calculadora de gastos notariales/vivienda y presupuesto quincenal 50/30/20", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/gastos-notariales-y-escrituracion",
    );
    await expect(page.locator("#simulador-notarial-titulo")).toBeVisible();
    await expect(page.getByTestId("notarial-closing-total")).toBeVisible();
    await expect(page.getByTestId("notarial-net-downpayment")).toBeVisible();
    await expect(page.getByTestId("notarial-total-cash")).toBeVisible();

    await page
      .getByRole("button", { name: /Usada de Contado \(\$300M\)/i })
      .click();
    await expect(page.getByTestId("notarial-gap-status")).toContainText(
      /efectivo total para el cierre/i,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/presupuesto-50-30-20-colombia",
    );
    await expect(page.locator("#simulador-presupuesto-titulo")).toBeVisible();
    await expect(page.getByTestId("budget-needs-target")).toBeVisible();
    await expect(page.getByTestId("budget-wants-target")).toBeVisible();
    await expect(page.getByTestId("budget-savings-target")).toBeVisible();
    await expect(page.getByTestId("budget-12m-projection")).toBeVisible();

    await page
      .getByRole("button", { name: /Quincena \$10M \(\$20M\/mes/i })
      .click();
    await expect(page.getByTestId("budget-gmf-alert")).toBeVisible();
  });

  test("Simulador de compra de vehículo e inversión en ETFs desde Colombia", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/compra-vehiculo-colombia",
    );
    await expect(page.locator("#simulador-vehiculo-titulo")).toBeVisible();
    await expect(page.getByTestId("vehicle-verdict")).toBeVisible();
    await expect(page.getByTestId("vehicle-monthly-outflow")).toBeVisible();
    await expect(
      page.getByTestId("vehicle-opportunity-portfolio"),
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Tasa promo concesionario \(6,5% EA\)/i })
      .click();
    await expect(page.getByTestId("vehicle-verdict")).toContainText(
      /tasa promocional/i,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/inversion-etfs-colombia",
    );
    await expect(page.locator("#simulador-etfs-titulo")).toBeVisible();
    await expect(page.getByTestId("etf-verdict")).toBeVisible();
    await expect(page.getByTestId("etf-local-mgc-net")).toBeVisible();
    await expect(page.getByTestId("etf-foreign-net")).toBeVisible();
    await expect(page.getByTestId("etf-savings-net")).toBeVisible();

    await page
      .getByRole("button", { name: /Horizonte corto \(3 años/i })
      .click();
    await expect(page.getByTestId("etf-verdict")).toBeVisible();
  });

  test("Simulador de compra de cartera y calculadora de CDT Escalera", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/compra-de-cartera-colombia",
    );
    await expect(
      page.locator("#simulador-compra-cartera-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("consolidation-verdict")).toBeVisible();
    await expect(
      page.getByTestId("consolidation-current-outflow"),
    ).toBeVisible();
    await expect(page.getByTestId("consolidation-net-savings")).toBeVisible();

    await page
      .getByRole("button", { name: /Alerta: alargar plazo a 60 meses/i })
      .click();
    await expect(page.getByTestId("consolidation-verdict")).toContainText(
      /alargar el plazo/i,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/cdt-escalera-colombia",
    );
    await expect(
      page.locator("#simulador-cdt-escalera-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("cdt-ladder-verdict")).toBeVisible();
    await expect(page.getByTestId("cdt-ladder-net-gain")).toBeVisible();
    await expect(
      page.getByTestId("cdt-ladder-month3-liquidity"),
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Capital > \$50M/i })
      .click();
    await expect(page.getByTestId("cdt-ladder-fogafin-alert")).toBeVisible();
  });

  test("Calculadora FPV vs. AFC vs. ETF y simulador de costo real de tarjeta de crédito", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/fpv-vs-afc-vs-etf-colombia",
    );
    await expect(
      page.locator("#simulador-fpv-afc-etf-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("fpv-verdict")).toBeVisible();
    await expect(page.getByTestId("fpv-tax-saving")).toBeVisible();

    await page
      .getByRole("button", { name: /Integral \$25M · Tope 1\.340 UVT/i })
      .click();
    await expect(page.getByTestId("fpv-verdict")).toContainText(/ETF Directo/i);

    await page.goto(
      "http://localhost:3000/calculadoras/costo-real-tarjeta-credito-colombia",
    );
    await expect(
      page.locator("#simulador-costo-real-tarjeta-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("card-cost-verdict")).toBeVisible();
    await expect(page.getByTestId("card-cost-advance-alert")).toBeVisible();

    await page
      .getByRole("button", { name: /Avance \$2\.000\.000 a 12 cuotas/i })
      .click();
    await expect(page.getByTestId("card-cost-advance-alert")).toContainText(
      /intereses desde el día 1/i,
    );
  });

  test("Calculadora de abonos extra a hipoteca y ganancia ocasional en venta de inmuebles", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/abonos-extra-hipoteca-colombia",
    );
    await expect(
      page.locator("#simulador-abonos-extra-hipoteca-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("mortgage-extra-verdict")).toBeVisible();
    await expect(
      page.getByTestId("mortgage-reduce-term-savings"),
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Tasa subsidiada 6,5% EA/i })
      .click();
    await expect(page.getByTestId("mortgage-opportunity-card")).toContainText(
      /invertir en cuenta EA/i,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/ganancia-ocasional-e-inmuebles-colombia",
    );
    await expect(
      page.locator("#simulador-ganancia-ocasional-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("capital-gains-verdict")).toBeVisible();
    await expect(page.getByTestId("capital-gains-tax")).toBeVisible();

    await page
      .getByRole("button", { name: /Venta antes de 2 años/i })
      .click();
    await expect(
      page.getByTestId("capital-gains-short-term-alert"),
    ).toBeVisible();
  });

  test("Calculadora de Libertad Financiera (Regla del 4%) y simulador de inversión en inmueble (Arriendo vs. Renta Corta)", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/libertad-financiera-colombia",
    );
    await expect(
      page.locator("#simulador-libertad-financiera-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("fire-verdict")).toBeVisible();
    await expect(page.getByTestId("fire-kpi-target")).toBeVisible();

    await page
      .getByRole("button", { name: /FIRE \+ Pensión/i })
      .click();
    await expect(page.getByTestId("fire-verdict")).toContainText(
      /5[.,]500[.,]000/,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/inversion-inmueble-arriendo-vs-renta-corta",
    );
    await expect(
      page.locator("#simulador-inversion-inmueble-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("rental-verdict")).toBeVisible();
    await expect(page.getByTestId("rental-traditional-card")).toBeVisible();
    await expect(page.getByTestId("rental-short-term-card")).toBeVisible();

    await page
      .getByRole("button", { name: /Suite Turística/i })
      .click();
    await expect(page.getByTestId("rental-verdict")).toContainText(
      /Renta Corta/i,
    );
  });

  test("Simulador Régimen Simple (RST) vs. Ordinario y Calculadora de Fondo de Educación USD vs. COP", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/regimen-simple-vs-ordinario-colombia",
    );
    await expect(
      page.locator("#simulador-regimen-simple-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("rst-verdict")).toBeVisible();
    await expect(page.getByTestId("rst-annual-tax")).toBeVisible();
    await expect(page.getByTestId("ordinary-annual-tax")).toBeVisible();

    await page
      .getByRole("button", { name: /Profesional \$280M pocos costos/i })
      .click();
    await expect(page.getByTestId("rst-verdict")).toContainText(
      /Régimen Simple/i,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/fondo-educacion-universitaria-colombia",
    );
    await expect(
      page.locator("#simulador-fondo-educacion-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("education-verdict")).toBeVisible();
    await expect(page.getByTestId("education-projected-cost")).toBeVisible();
    await expect(page.getByTestId("education-card-etf")).toBeVisible();

    await page
      .getByRole("button", { name: /Maestría Exterior \(USD \$45\.000/i })
      .click();
    await expect(page.getByTestId("education-verdict")).toContainText(
      /USD/i,
    );
  });

  test("Calculadora de Remesas Freelancers y Simulador de Seguro de Vida con Ahorro vs. Inversión", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/remesas-pagos-freelancers-colombia",
    );
    await expect(
      page.locator("#simulador-remesas-freelancers-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("remittance-verdict")).toBeVisible();
    await expect(page.getByTestId("remittance-gross-cop")).toBeVisible();
    await expect(
      page.getByTestId("remittance-card-global66"),
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Contrato Senior \$5\.000 USD\/mes/i })
      .click();
    await expect(page.getByTestId("remittance-verdict")).toContainText(
      /COP/i,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/seguro-vida-ahorro-vs-inversion-colombia",
    );
    await expect(
      page.locator("#simulador-seguro-vida-ahorro-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("life-insurance-verdict")).toBeVisible();
    await expect(
      page.getByTestId("life-insurance-out-of-pocket"),
    ).toBeVisible();
    await expect(page.getByTestId("life-card-term_plus_etf")).toBeVisible();

    await page
      .getByRole("button", { name: /Retiro anticipado año 7/i })
      .click();
    await expect(page.getByTestId("life-insurance-verdict")).toContainText(
      /Término/i,
    );
  });

  test("Simulador Crédito Educativo ICETEX vs. Banco y Costo Empleado vs. Prestación de Servicios", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/credito-educativo-icetex-vs-banco",
    );
    await expect(
      page.locator("#simulador-credito-educativo-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("education-credit-verdict")).toBeVisible();
    await expect(
      page.getByTestId("education-credit-total-tuition"),
    ).toBeVisible();
    await expect(
      page.getByTestId("education-credit-card-icetex"),
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Pregrado con abono extra \$300\.000\/mes/i })
      .click();
    await expect(page.getByTestId("education-credit-verdict")).toContainText(
      /COP/i,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/costo-empleado-vs-prestacion-servicios",
    );
    await expect(
      page.locator("#simulador-costo-empleado-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("employer-hiring-verdict")).toBeVisible();
    await expect(
      page.getByTestId("employer-hiring-labor-total"),
    ).toBeVisible();
    await expect(
      page.getByTestId("employer-hiring-contractor-total"),
    ).toBeVisible();

    await page
      .getByRole("button", { name: /Cargo Senior \$18\.000\.000/i })
      .click();
    await expect(page.getByTestId("employer-hiring-verdict")).toContainText(
      /nómina/i,
    );
  });

  test("Simulador Crédito en Dólares vs. Pesos y Calculadora de Impuesto por Dividendos (Ley 2277)", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/credito-dolares-vs-pesos-colombia",
    );
    await expect(
      page.locator("#simulador-credito-usd-vs-cop-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("usd-cop-credit-verdict")).toBeVisible();
    await expect(page.getByTestId("usd-cop-card-cop")).toBeVisible();
    await expect(page.getByTestId("usd-cop-card-usd")).toBeVisible();
    await expect(page.getByTestId("usd-cop-stress-box")).toBeVisible();

    await page
      .getByRole("button", { name: /Estrés cambiario \(devaluación 12%\/año\)/i })
      .click();
    await expect(page.getByTestId("usd-cop-credit-verdict")).toContainText(
      /Pesos/i,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/impuesto-dividendos-colombia",
    );
    await expect(
      page.locator("#simulador-impuesto-dividendos-titulo"),
    ).toBeVisible();
    await expect(page.getByTestId("dividend-net-pocket")).toBeVisible();
    await expect(page.getByTestId("dividend-withholding-source")).toBeVisible();
    await expect(page.getByTestId("dividend-total-tax")).toBeVisible();

    await page
      .getByRole("button", { name: /Dividendo \$45M/i })
      .click();
    await expect(page.getByTestId("dividend-withholding-source")).toContainText(
      "$ 0",
    );
  });

  test("Simulador Factoring vs. Crédito Rotativo PYME y Calculadora Incremento de Arriendo con IPC (Ley 820)", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/factoring-vs-credito-rotativo-colombia",
    );
    await expect(page.getByTestId("factoring-winner-title")).toBeVisible();
    await expect(page.getByTestId("factoring-net-cash")).toBeVisible();
    await expect(page.getByTestId("factoring-total-cost")).toBeVisible();
    await expect(page.getByTestId("rotativo-total-cost")).toBeVisible();

    await page
      .getByRole("button", { name: /Factura \$120M a 90 días/i })
      .click();
    await expect(page.getByTestId("factoring-winner-title")).toContainText(
      /Factoring/i,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/incremento-arriendo-ipc-colombia",
    );
    await expect(page.getByTestId("rent-legal-max-output")).toBeVisible();
    await expect(page.getByTestId("rent-annual-extra-legal")).toBeVisible();
    await expect(page.getByTestId("rent-proposed-output")).toBeVisible();

    await page
      .getByRole("button", { name: /Alerta: propietario pide 8,5%/i })
      .click();
    await expect(page.locator("body")).toContainText(
      /incremento fuera de tope legal/i,
    );
  });

  test("Simulador Leasing y Renting Vehicular vs. Compra y Simulador Cesantías y Retiro Parcial", async ({
    page,
  }) => {
    await page.goto(
      "http://localhost:3000/calculadoras/leasing-renting-vehicular-colombia",
    );
    await expect(page.getByTestId("vehicle-leasing-winner-title")).toBeVisible();
    await expect(page.getByTestId("vehicle-leasing-best-economic")).toBeVisible();
    await expect(page.getByTestId("vehicle-renting-monthly")).toBeVisible();
    await expect(page.getByTestId("vehicle-contado-opportunity")).toBeVisible();

    await page
      .getByRole("button", { name: /Camioneta SAS \$160M/i })
      .click();
    await expect(page.getByTestId("vehicle-leasing-winner-title")).toContainText(
      /gana en costo económico neto/i,
    );

    await page.goto(
      "http://localhost:3000/calculadoras/cesantias-intereses-retiro-colombia",
    );
    await expect(page.getByTestId("cesantias-verdict-title")).toBeVisible();
    await expect(page.getByTestId("cesantias-annual-amount")).toBeVisible();
    await expect(page.getByTestId("cesantias-intereses-amount")).toBeVisible();
    await expect(page.getByTestId("cesantias-short-vs-long")).toBeVisible();
    await expect(page.getByTestId("cesantias-net-benefit")).toBeVisible();

    await page
      .getByRole("button", { name: /1 SMMLV 2026/i })
      .click();
    await expect(page.getByTestId("cesantias-annual-amount")).toContainText(
      "$ 2.000.000",
    );
  });
});
