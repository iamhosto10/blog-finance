# Monopolombiano — Bitácora de Monetización y Experimentos

> Registro persistente para la automatización nocturna (`Monopolombiano — Monetización Nocturna`, horario estricto 3:00–6:00 AM `America/Bogota`).
> Cada ejecución debe leer este archivo primero, elegir 1–2 acciones concretas del backlog priorizado, validar `lint` + `test` + `build`, desplegar y registrar los resultados aquí.

---

## Estrategia Activa (Colombia-first)

1. **Nivel 1 (Autónomo inmediato)**: Captura de leads + plantillas Excel/Google Sheets descargables (`/api/files/[slug]`) + vitrina `/recursos` (plantillas PRO y diagnóstico financiero 1-a-1) + tracking de conversiones GA4 + higiene SEO/JSON-LD.
2. **Nivel 2 (Alto margen, requiere links/cuentas de Gerardo)**: Pasarela de pago colombiana (**Wompi**, **Bold Link de Pago**, **Mercado Pago** o **Hotmart** con PSE/Nequi) + enlaces de afiliados/referidos en las 7 calculadoras de rentabilidad y el comparador de 20 tarjetas de crédito.
3. **Nivel 3 (B2B)**: Página `/anunciate` (Media Kit) para patrocinios con fintechs, neobancos y apps tributarias en Colombia.
4. **AdSense**: Mantener solo como ingreso pasivo secundario en bloques informativos donde no compita con CTAs propios de mayor conversión.

---

## Bloqueos / Solicitudes Pendientes para Gerardo (pedir o recordar por correo)

- [x] **Verificar dominio `monopolombiano.com` en Resend** — Completado (`2026-11-23`): dominio verificado y activo con remitente `info@monopolombiano.com`, correos automáticos de bienvenida y entrega de plantillas en `/api/subscribe` y confirmaciones automáticas en `/api/recursos` y `/api/anunciate`.
- [x] **Activar cobro inmediato en Colombia (`/recursos`)** — Activado (`2026-11-23`) vía transferencia inmediata **Bre-B** (`Lulo Bank`), visible únicamente tras enviar el formulario y en el correo automático de confirmación desde `info@monopolombiano.com`. *(Opcional futuro: agregar pasarela automática Wompi/Bold/Mercado Pago/Hotmart si se requiere pago con tarjeta).*
- [ ] **Compartir links de referido / afiliado** (Global66, Lulo, Nu, Trii, Tyba, Wise, Tributi, ComparaOnline, Amazon) para integrarlos en las calculadoras y el comparador de tarjetas.
- [ ] **(Opcional) Instalar `edge-tts`** si se desea voz neuronal colombiana (`es-CO-SalomeNeural` / `es-CO-GonzaloNeural`) en lugar de la voz local de macOS (`say -v Paulina`) para los audios de los blogs.

---

## Backlog Priorizado de Próximos Experimentos

1. **Exp #9 — Actualización de tasas `profitability` y `applyUrl` en Sanity Studio**:
   - Confirmar y ajustar en Sanity Studio las tasas exactas vigentes de Nu, Lulo, Pibank, Global66, Bold, Rappi y Banco Popular, y poblar `applyUrl` en los 20 documentos `cards` o variables `NEXT_PUBLIC_AFFILIATE_*_URL`.
2. **Exp #10 — Pasarela de pago automática con tarjeta/PSE en `/recursos` (complemento a Bre-B)**:
   - Activar links de pago de Wompi / Bold / Mercado Pago / Hotmart en `lib/recursos.ts` cuando Gerardo los comparta para complementar el cobro inmediato por Bre-B (`Lulo Bank`) ya activo.
3. **Exp #29 — Simulador de compra de cartera / ahorro en intereses en `calculadora-de-credito` y guía interactiva de cuota inicial + subsidio en `simulador-de-leasing-y-vivienda`**:
   - Permitir comparar la tasa actual de tarjeta/crédito vs. una compra de cartera (cuánto se ahorra en intereses totales y meses) para canalizar leads hacia `plan-salida-deudas-y-tarjetas-colombia` y `/recursos#diagnostico-financiero-1a1`.
4. **Exp #30 — Auditoría de enlaces internos desde artículos hacia `/guias` y `/anunciate` en el menú/footer móvil**:
   - Revisar distribución de autoridad hacia `/guias` desde artículos y páginas de categoría, y evaluar un acceso visible en el bloque de calculadoras relacionadas.

---

## Registro de Experimentos Ejecutados

### 2026-12-02 — Experimento #27: Mini-simulador interactivo de impacto neto (retención + 4x1000) en artículos y calculadoras de ahorro/inversión + Fix de capitalización y Experimento #28: Refuerzo de enlaces internos Home / `/calculadoras` → `/guias`
- **Hipótesis**: Integrar un mini-simulador interactivo ligero de **impacto neto real (retención en la fuente 7% en cuentas sobre umbral UVT diario vs. 4% en CDT + 4x1000 del 0,4%)** dentro de artículos de ahorro, inversión, tasas e impuestos y en `calculadora-de-ahorro` / `simulador-de-inversion` convierte la lectura pasiva en interacción tangible y dirige usuarios hacia el comparador real y la plantilla PRO; además, corregir el selector de frecuencia de capitalización (`compounding`) en `calculadora-de-ahorro` protege la precisión del cálculo, y reforzar los enlaces internos desde Home (`IntroductionSection` + `CategoriesHome`) y `/calculadoras` hacia `/guias` acelera el descubrimiento de herramientas por meta financiera.
- **Cambios realizados**:
  - **Motor y mini-simulador de impacto neto (`lib/netYieldImpact.ts`, `components/CommonComponents/NetYieldMiniSimulator.tsx`)**:
    - Creado `calculateNetYieldImpact` (consistente con `calculatefinalAmountLulo` y `lib/cdtVsAccount.ts`) para calcular interés bruto, retención (`7%` sobre umbral UVT diario en cuentas vs. `4%` en CDT), 4x1000 opcional (`0,4%`), ganancia neta real, **tasa neta efectiva (% EA)** y desgaste en puntos EA.
    - Creado `shouldShowNetYieldMiniSimulator` para activar el bloque `#mini-simulador-impacto-neto` únicamente en artículos con temática `rentabilidad`, `inversion` o `impuestos` (antes de `#article-conversion-cta`, sin competir con AdSense), con presets de capital (`$2M`–`$25M`), tasa (`9%`–`12%`), plazo (`3`–`24` meses), switch accesible `role="switch"` de `4x1000`, CTAs hacia `/calculadoras/calculadora-de-rentabilidad#cdt-vs-cuenta-remunerada` y `/recursos#plantilla-finanzas-colombia`, y eventos GA4 (`net_impact_sim_interact`, `net_impact_cta_click`, `product_cta_click`).
    - Integrado en `app/economia-hoy/[slug]/Clientpage.tsx`, `app/finanzas-personales/[slug]/Clientpage.tsx`, `app/tips-financieros/[slug]/Clientpage.tsx`, `app/calculadoras/calculadora-de-ahorro/ClientPage.tsx` (donde también se corrigió `handleChangeCompounding` que actualizaba `frecuency` en lugar de `compounding`) y `app/calculadoras/simulador-de-inversion/ClientPage.tsx`.
  - **Auditoría y refuerzo de enlaces internos hacia `/guias` (`components/Home/HomeGoalsStrip.tsx`, `components/IntroductionSection/IntroductionSection.tsx`, `components/CategoriesHome/CategoriesHome.tsx`, `app/calculadoras/page.tsx`)**:
    - Añadido `HomeGoalsStrip` en `IntroductionSection` con acceso directo a `/guias` y las 4 metas (`#ahorro-rentabilidad`, `#deudas-tarjetas`, `#comprar-vivienda`, `#impuestos-divisas`) con evento GA4 `home_guides_goal_click`.
    - Añadida sección `"GUÍAS POR META"` en `CategoriesHome` (sidebar de Home) y banner de atajo hacia `/guias` y `/recursos` en `app/calculadoras/page.tsx`.
  - **Pruebas y validación**: añadida suite `__tests__/net-yield-impact.test.ts` (5 pruebas) y ampliada `tests/flujos-monetizacion.spec.ts` (1 nueva prueba E2E para enlace Home → `/guias` y mini-simulador en `calculadora-de-ahorro`). Validado localmente con `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), `npm run test` (11 archivos, 57/57 pruebas pasando) y `npm run build` (62/62 páginas compiladas y prerenderizadas sin errores).
- **Archivos tocados**:
  - `lib/netYieldImpact.ts`, `components/CommonComponents/NetYieldMiniSimulator.tsx`, `components/Home/HomeGoalsStrip.tsx`
  - `app/economia-hoy/[slug]/Clientpage.tsx`, `app/finanzas-personales/[slug]/Clientpage.tsx`, `app/tips-financieros/[slug]/Clientpage.tsx`
  - `app/calculadoras/calculadora-de-ahorro/ClientPage.tsx`, `app/calculadoras/simulador-de-inversion/ClientPage.tsx`, `app/calculadoras/page.tsx`
  - `components/IntroductionSection/IntroductionSection.tsx`, `components/CategoriesHome/CategoriesHome.tsx`
  - `__tests__/net-yield-impact.test.ts`, `tests/flujos-monetizacion.spec.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Mayor interacción en artículos de ahorro/tasas/impuestos (`net_impact_sim_interact`), aumento de clics hacia `/calculadoras/calculadora-de-rentabilidad` y `/recursos#plantilla-finanzas-colombia` (`net_impact_cta_click`, `product_cta_click`), y mayor tráfico interno desde Home hacia `/guias` (`home_guides_goal_click`).
- **Próximos pasos**: Activar Exp #9 / Exp #10 en cuanto Gerardo confirme tasas vigentes en Sanity `profitability`, comparta links de afiliado/referido y opcionalmente links de pago con tarjeta/PSE; de forma autónoma continuar con Exp #29 (simulador de compra de cartera en `calculadora-de-credito`).

### 2026-12-01 — Experimento #25: Hub Editorial y de Herramientas por Meta Financiera (`/guias`) y Experimento #26: Página `404` Inteligente de Recuperación y Conversión
- **Hipótesis**: Agrupar las 15 calculadoras, los artículos clave de Sanity, las plantillas gratuitas descargables y las ofertas de `/recursos` por **meta financiera real** (`Ahorro y Rentabilidad`, `Deudas y Tarjetas`, `Comprar Vivienda`, `Impuestos y Dólar`) en `/guias` reduce la fricción de descubrimiento frente a la taxonomía editorial tradicional y mejora el SEO temático; paralelamente, reemplazar el antiguo `404` vacío (`<h6>pagina no encntrada</h6>`) por una página de recuperación con accesos directos a `calculadora-de-rentabilidad`, `comparador-de-tarjetas`, `/guias` y `/recursos` evita rebotes inmediatos en URLs rotas o antiguas.
- **Cambios realizados**:
  - **Hub `/guias` organizado por meta financiera (`lib/financialGoals.ts`, `app/guias/page.tsx`, `app/guias/GuiasClient.tsx`)**:
    - Definidas las 4 metas en `FINANCIAL_GOALS` cubriendo las 15/15 calculadoras sin duplicados ni omisiones, subcategorías clave, selección dinámica de artículos desde Sanity (reutilizando `selectArticlesByKeywords` extraído en `lib/calculatorGuides.ts`), descarga inline de lead magnet vía `<CalculatorResultCta />` (`/api/subscribe` + `/api/files/[slug]`) y enlace directo a `/recursos`.
    - Añadido filtrado interactivo accesible (`role="tablist"` / `role="tab"`, soporte `?meta=` y `#hash`), sección visible de `<FAQ data={GUIAS_FAQS} />`, metadata SEO (`es_CO`, canonical `/guias`) y JSON-LD (`BreadcrumbList` + `CollectionPage` + `ItemList` + `FAQPage` mediante `buildCollectionPageJsonLd` ampliado en `lib/structuredData.ts`).
    - Integrado `/guias` en `app/sitemap.ts`, `components/Footer/footer.tsx`, `components/Navbar/Navbar.tsx` y `components/Home/HomeConversionBar.tsx` con eventos GA4 (`guides_goal_filter`, `guides_calculator_click`, `guides_category_click`, `guides_article_click`, `product_cta_click`).
  - **Página `404` de recuperación y conversión (`app/not-found.tsx`)**:
    - Reemplazado el texto plano con error tipográfico por una vista de recuperación con tarjetas hacia `Mejor cuenta hoy` (`/calculadoras/calculadora-de-rentabilidad`), `Comparador de 20 tarjetas`, `/guias`, `/recursos`, `/calculadoras` y `/` con tracking GA4 `not_found_recovery_click`.
  - **Pruebas y validación**: añadida suite `__tests__/financial-goals.test.ts` (3 pruebas) y ampliada `tests/flujos-monetizacion.spec.ts` (2 nuevas pruebas E2E para `/guias` y `404`). Validado localmente con `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), `npm run test` (10 archivos, 52/52 pruebas pasando) y `npm run build` (62/62 páginas compiladas y prerenderizadas sin errores).
- **Archivos tocados**:
  - `lib/financialGoals.ts`, `lib/calculatorGuides.ts`, `lib/structuredData.ts`
  - `app/guias/page.tsx`, `app/guias/GuiasClient.tsx`, `app/not-found.tsx`
  - `app/sitemap.ts`, `components/Footer/footer.tsx`, `components/Navbar/Navbar.tsx`, `components/Home/HomeConversionBar.tsx`
  - `__tests__/financial-goals.test.ts`, `tests/flujos-monetizacion.spec.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Mayor páginas/sesión y clics desde exploración orgánica hacia las 15 calculadoras (`guides_calculator_click`), captación de leads desde `/guias`, y reducción de rebote en visitas `404` (`not_found_recovery_click`).
- **Próximos pasos**: Activar Exp #9 / Exp #10 en cuanto Gerardo confirme tasas vigentes en Sanity `profitability`, comparta links de afiliado/referido y opcionalmente links de pago con tarjeta/PSE; de forma autónoma continuar con Exp #27 (mini-simulador de impacto neto retención/4x1000).

### 2026-11-30 — Experimento #23: Comparador Interactivo CDT vs. Cuenta Remunerada con datos de Sanity y Experimento #24: Cobertura E2E en Playwright para flujos de monetización
- **Hipótesis**: Incorporar un comparador interactivo **CDT vs. Cuenta Remunerada** directamente en `/calculadoras/calculadora-de-rentabilidad` (considerando retención en la fuente del 4% en CDTs vs. 7% en cuentas remuneradas, 4x1000 independiente y cálculo exacto de la tasa CDT de equilibrio) resuelve la duda #1 de los ahorradores colombianos y canaliza tráfico desde `simulador-de-inversion` hacia cuentas afiliadas y `/recursos`; paralelamente, ampliar las pruebas E2E en Playwright (`tests/flujos-monetizacion.spec.ts`) protege los embudos críticos (`/recursos`, `/anunciate`, `comparador-de-tarjetas` y `calculadora-de-rentabilidad`) contra regresiones antes de cada despliegue.
- **Cambios realizados**:
  - **Motor y comparador CDT vs. Cuenta Remunerada (`lib/cdtVsAccount.ts`, `components/CommonComponents/Profitability/CdtVsAccountComparator.tsx`)**:
    - Creado `compareCdtVsAccount` para enfrentar la cuenta remunerada seleccionada desde Sanity (`Nu`, `Lulo`, `Pibank`, `Bold`, `Global66`, `Rappi`, `Popular`, preseleccionando el #1 vigente) contra un CDT en Colombia (tasa EA editable y presets `9.0%`–`12.5%`), descontando `7%` de retención (sobre umbral diario UVT) vs. `4%` en CDT, toggles independientes de `4x1000` (`0,4%`), veredicto neto en COP y **tasa CDT de equilibrio (`breakevenCdtEaPercent`)**.
    - Integrado `#cdt-vs-cuenta-remunerada` en `app/calculadoras/calculadora-de-rentabilidad/ClientPage.tsx` con enlace directo desde `ProfitabilityRankingComparator.tsx` y tarjeta de enlace cruzado en `app/calculadoras/simulador-de-inversion/ClientPage.tsx`.
    - Añadida pregunta frecuente sobre CDT (4%) vs. Cuenta Remunerada (7%) en `lib/calculatorFaqs.ts` para reforzar `<FAQ />` y `FAQPage` JSON-LD en `/calculadoras/calculadora-de-rentabilidad`.
  - **Cobertura E2E en Playwright (`tests/flujos-monetizacion.spec.ts`)**:
    - Añadidas 4 pruebas E2E ejecutadas por CI en Chromium, Firefox y WebKit: interacción del ranking cruzado y comparador CDT vs. Cuenta en `/calculadoras/calculadora-de-rentabilidad`, filtro `$0 Cuota de manejo` y comparación en `/calculadoras/comparador-de-tarjetas`, preselección `?producto=kit-comprador-vivienda` y envío simulado con datos Bre-B en `/recursos`, y cotización B2B en `/anunciate`.
  - **Pruebas y validación**: añadida suite `__tests__/cdt-vs-account.test.ts` (4 pruebas). Validado localmente con `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), `npm run test` (9 archivos, 49/49 pruebas pasando) y `npm run build` (61/61 páginas compiladas y prerenderizadas sin errores).
- **Archivos tocados**:
  - `lib/cdtVsAccount.ts`, `lib/calculatorFaqs.ts`
  - `components/CommonComponents/Profitability/CdtVsAccountComparator.tsx`, `components/CommonComponents/Profitability/ProfitabilityRankingComparator.tsx`
  - `app/calculadoras/calculadora-de-rentabilidad/ClientPage.tsx`, `app/calculadoras/simulador-de-inversion/ClientPage.tsx`
  - `__tests__/cdt-vs-account.test.ts`, `tests/flujos-monetizacion.spec.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Mayor tiempo en página y clics `cdt_vs_account_interact` / `affiliate_click` / `product_cta_click` en `calculadora-de-rentabilidad`, flujo adicional desde `simulador-de-inversion`, y detección automática de regresiones en CI sobre los 4 flujos clave de monetización.
- **Próximos pasos**: Activar Exp #9 / Exp #10 en cuanto Gerardo confirme tasas vigentes en Sanity `profitability`, comparta links de afiliado/referido y opcionalmente links de pago con tarjeta/PSE; de forma autónoma evaluar Exp #25 (hub `/guias` por meta financiera).

### 2026-11-29 — Experimento #21: Cero advertencias de ESLint + Accesibilidad en formularios de calculadoras y Experimento #22: Tarjetas destacadas ($0 cuota de manejo) en Comparador + Prueba de valor, FAQPage y preselección en `/recursos`
- **Hipótesis**: Llevar `npm run lint` a `0` advertencias y corregir los inputs/selects sin `label` o `aria-label` (y con `type="string"` no estándar) mejora la accesibilidad en lector de pantalla/teclado móvil y la puntuación de Lighthouse; paralelamente, mostrar de entrada una vitrina interactiva de **tarjetas destacadas ($0 cuota de manejo, cashback/millas y mejor puntaje)** con comparativa pre-cargada y comparación en 1 clic reduce la fricción del `comparador-de-tarjetas`, mientras que añadir pilares de valor/garantía, `FAQPage` JSON-LD (6 preguntas) y preselección por URL (`#id` / `?producto=`) en `/recursos` incrementa la conversión hacia solicitud de pago por Bre-B.
- **Cambios realizados**:
  - **Limpieza completa de ESLint (`0` warnings/errors, `Exp #21`)**:
    - Eliminados imports, variables y cálculos duplicados sin usar en `app/calculadoras/page.tsx`, `app/sitemap.ts`, `components/4x1000/Calculator.tsx`, `components/CommonComponents/CookieBanner.tsx`, `components/CommonComponents/Profitability/Profitability.tsx`, `app/calculadoras/calculadora-de-ahorro/ClientPage.tsx`, `app/calculadoras/calculadora-de-credito/ClientPage.tsx` y `app/calculadoras/simulador-de-inversion/ClientPage.tsx`.
    - Corregidos hooks `useEffect` (`exhaustive-deps`) en `app/calculadoras/simulador-de-inversion/ClientPage.tsx` y `components/MusicPlayer/MusicPlayer.tsx` (mediante `volumeRef` para evitar recargar WaveSurfer al cambiar el volumen).
  - **Accesibilidad e `inputMode` en formularios de calculadoras (`Exp #21`)**:
    - Reemplazados atributos inválidos `type="string"` por `type="text"` con `inputMode="numeric"` / `"decimal"` e incorporados `id`, `<label htmlFor>` / `aria-label` y `role="switch"` + `aria-checked` en `components/4x1000/Calculator.tsx`, `components/CommonComponents/Profitability/Profitability.tsx`, `components/nu/Table.tsx`, `app/calculadoras/calculadora-de-ahorro/ClientPage.tsx`, `app/calculadoras/calculadora-de-credito/ClientPage.tsx`, `app/calculadoras/simulador-de-inversion/ClientPage.tsx` y `app/calculadoras/simulador-de-leasing-y-vivienda/ClientPage.tsx`.
  - **Tarjetas destacadas y comparativa inmediata en `/calculadoras/comparador-de-tarjetas` (`Exp #22`, `lib/cardComparatorHighlights.ts`)**:
    - Creado `lib/cardComparatorHighlights.ts` (`isNoFeeCard`, `filterHighlightedCards`, `pickDefaultComparisonPair`) para filtrar y ordenar tarjetas desde Sanity por `$0 cuota de manejo`, `cashback/millas`, `mejor puntaje` y `destacadas`.
    - Integrada sección **"Tarjetas destacadas sin cuota de manejo y mejor puntaje"** en `app/calculadoras/comparador-de-tarjetas/ClientPage.tsx` con pestañas accesibles (`role="tab"`), par inicial pre-cargado en `FICHA TÉCNICA`, botón **"Comparar Top 2 sin cuota ($0)"**, botones **"+ Comparar"** / **"Solicitar"** y eventos GA4 (`card_highlight_compare`, `affiliate_click`).
  - **Refuerzo de conversión y SEO en `/recursos` (`Exp #22`, `lib/recursos.ts`, `app/recursos/RecursosClient.tsx`, `app/recursos/page.tsx`)**:
    - Añadida preselección automática desde hash (`#diagnostico-financiero-1a1`, `#kit-comprador-vivienda`, `#plantilla-finanzas-colombia`) o `?producto=...` para que los enlaces contextuales desde calculadoras y artículos seleccionen el producto exacto en el formulario.
    - Agregada sección **"¿Por qué estas herramientas te ahorran tiempo y dinero desde el día 1?"** (3 pilares de confianza/garantía), ampliadas `RECURSOS_FAQS` de 3 a 6 objeciones frecuentes de compra e inyectado `FAQPage` en el JSON-LD de `app/recursos/page.tsx`.
  - **Pruebas y validación**: añadida suite `__tests__/card-comparator.test.ts` (6 pruebas) y ampliada `__tests__/subscribers.test.ts`. Validado localmente con `npx tsc --noEmit`, `npm run lint` (`✔ No ESLint warnings or errors`), `npm run test` (8 archivos, 45/45 pruebas pasando) y `npm run build` (61/61 rutas compiladas y prerenderizadas sin errores).
- **Archivos tocados**:
  - `lib/cardComparatorHighlights.ts`, `lib/recursos.ts`
  - `app/calculadoras/comparador-de-tarjetas/ClientPage.tsx`, `app/recursos/RecursosClient.tsx`, `app/recursos/page.tsx`
  - `app/calculadoras/page.tsx`, `app/sitemap.ts`, `components/4x1000/Calculator.tsx`, `components/CommonComponents/CookieBanner.tsx`, `components/CommonComponents/Profitability/Profitability.tsx`, `components/nu/Table.tsx`, `components/MusicPlayer/MusicPlayer.tsx`
  - `app/calculadoras/calculadora-de-ahorro/ClientPage.tsx`, `app/calculadoras/calculadora-de-credito/ClientPage.tsx`, `app/calculadoras/simulador-de-inversion/ClientPage.tsx`, `app/calculadoras/simulador-de-leasing-y-vivienda/ClientPage.tsx`
  - `__tests__/card-comparator.test.ts`, `__tests__/subscribers.test.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Mejor puntuación de accesibilidad y SEO en Lighthouse, mayor tasa de interacción en `comparador-de-tarjetas` (`card_highlight_compare` y `affiliate_click`), y mayor conversión de visita a solicitud (`service_inquiry`) en `/recursos`.
- **Próximos pasos**: Activar Exp #9 / Exp #10 en cuanto Gerardo confirme tasas vigentes en Sanity `profitability`, comparta links de afiliado/referido y opcionalmente links de pago con tarjeta/PSE; de forma autónoma avanzar con Exp #23 (comparativa rápida CDT vs Cuenta Remunerada con datos reales y ampliación de pruebas E2E).

### 2026-11-28 — Experimento #19: Optimización `next/image` en Navbar, GraphicsTable, Tarjetas y Calculadoras y Experimento #20: Lead Magnet CDT vs. Cuenta Remunerada + Micro-barra Contextual en Artículos Largos
- **Hipótesis**: Migrar la totalidad de los elementos `<img>` restantes a `next/image` (y `SanityImage` con loader CDN de Sanity en `comparador-de-tarjetas`) elimina las advertencias `no-img-element` / `jsx-a11y/alt-text`, estabiliza CLS y optimiza el peso de imágenes en WebP/AVIF; paralelamente, ofrecer un lead magnet específico de **CDT vs. Cuenta Remunerada** para `simulador-de-inversion`, `calculadora-de-ahorro` y artículos de inversión eleva la tasa de captura `lead_signup`, mientras que una micro-barra flotante no intrusiva en artículos largos (`>= 3` secciones) incrementa los clics hacia las calculadoras antes del rebote.
- **Cambios realizados**:
  - **Migración completa a `next/image` y `SanityImage` (`Exp #19`)**:
    - Reemplazados los logos `<img>` en `components/Navbar.tsx` por `<Image priority />` con dimensiones explícitas (`180x180` y `80x80`).
    - Reemplazados todos los iconos decorativos de `/assets/graphicsTable/*.png` por `<Image width={...} height={...} alt="" aria-hidden="true" />` en `components/CommonComponents/GraphicsTable/GraphicsTable.tsx` y en las 4 calculadoras restantes (`calculadora-de-ahorro`, `simulador-de-inversion`, `calculadora-de-credito` y `simulador-de-leasing-y-vivienda`), alcanzando `0` etiquetas `<img>` en `app/` y `components/`.
    - Migradas las 9 imágenes de Sanity (bancos, franquicias y tarjetas) en `app/calculadoras/comparador-de-tarjetas/ClientPage.tsx` al componente `<SanityImage />` (`sanityLoader` en CDN de Sanity sin consumir cuota de optimización de Vercel).
  - **Lead magnet CDT vs. Cuenta Remunerada (`Exp #20`, `lib/leadMagnets.ts`, `lib/emails.ts`, `lib/articleCta.ts`)**:
    - Creada la plantilla `.csv` UTF-8 BOM `comparativa-cdt-vs-cuenta-remunerada-colombia` con simulador comparativo (CDT vs. Cuenta EA), retención en la fuente (4% vs. 7%), impacto del 4x1000, checklist de decisión y tabla de metas de ahorro/inversión.
    - Conectado el nuevo lead magnet a `CALCULATOR_CTA_CONFIG` (`ahorro` e `inversion`), a los artículos/subcategorías de `inversion` en `lib/articleCta.ts` y a la entrega automática por correo en `resolveLeadMagnetForSource` (`lib/emails.ts`).
  - **Micro-barra contextual en artículos largos (`ArticleFloatingCalculatorBar.tsx`)**:
    - Creado `components/CommonComponents/ArticleFloatingCalculatorBar.tsx` y helper `shouldShowArticleStickyBar` (`MIN_BODY_SECTIONS_FOR_STICKY_BAR = 3`). Aparece solo tras hacer scroll (`> 420px`) en artículos extensos (`>= 3` secciones), se oculta automáticamente al llegar al bloque `#article-conversion-cta` (`IntersectionObserver`) o al cerrarla el usuario, y dispara eventos GA4 `article_sticky_calculator_click` y `article_sticky_lead_jump`. Integrado en `economia-hoy/[slug]`, `finanzas-personales/[slug]` y `tips-financieros/[slug]`.
  - **Pruebas y validación**: ampliadas `__tests__/monetization-seo.test.ts`, `__tests__/article-cta.test.ts` y `__tests__/emails.test.ts`. Validado localmente con `npx tsc --noEmit`, `npm run lint` (0 advertencias `no-img-element` / `jsx-a11y/alt-text`), `npm run test` (7 archivos, 39/39 pruebas pasando) y `npm run build` (61/61 rutas compiladas y prerenderizadas sin errores).
- **Archivos tocados**:
  - `components/Navbar.tsx`, `components/CommonComponents/GraphicsTable/GraphicsTable.tsx`
  - `app/calculadoras/comparador-de-tarjetas/ClientPage.tsx`, `app/calculadoras/calculadora-de-ahorro/ClientPage.tsx`, `app/calculadoras/simulador-de-inversion/ClientPage.tsx`, `app/calculadoras/calculadora-de-credito/ClientPage.tsx`, `app/calculadoras/simulador-de-leasing-y-vivienda/ClientPage.tsx`
  - `lib/leadMagnets.ts`, `lib/emails.ts`, `lib/articleCta.ts`
  - `components/CommonComponents/ArticleConversionCta.tsx`, `components/CommonComponents/ArticleFloatingCalculatorBar.tsx`
  - `app/economia-hoy/[slug]/Clientpage.tsx`, `app/finanzas-personales/[slug]/Clientpage.tsx`, `app/tips-financieros/[slug]/Clientpage.tsx`
  - `__tests__/monetization-seo.test.ts`, `__tests__/article-cta.test.ts`, `__tests__/emails.test.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Reducción de CLS/LCP en calculadoras y eliminadas las advertencias `no-img-element`, mayor tasa de suscripción en `simulador-de-inversion` y `calculadora-de-ahorro` (`lead_signup` / `lead_magnet_download`) y mayor CTR hacia calculadoras desde artículos extensos (`article_sticky_calculator_click`).
- **Próximos pasos**: Activar Exp #9 / Exp #10 en cuanto Gerardo confirme tasas vigentes en Sanity `profitability`, comparta links de afiliado/referido y opcionalmente links de pago con tarjeta/PSE; de forma autónoma continuar con Exp #21 (limpieza de deuda técnica de lint y accesibilidad en formularios) y Exp #22 (sección destacada de tarjetas sin cuota de manejo / prueba social en `/recursos`).

### 2026-11-27 — Experimento #17: Enlazado interno calculadoras ↔ artículos + Schema `FinancialProduct` y Experimento #18: Core Web Vitals (`next/image`) en calculadoras + SEO en páginas institucionales
- **Hipótesis**: Conectar las 15 calculadoras de regreso hacia las guías y subcategorías del blog aumenta páginas por sesión y distribuye autoridad SEO interna en ambos sentidos; emitir datos estructurados `FinancialProduct` (`SavingsAccount` con tasas EA dinámicas desde Sanity y `CreditCard` con tasa EA y cuota de manejo) mejora la elegibilidad de rich results financieros; y migrar las imágenes hero de alto tráfico (`4x1000`, `conversor-dolares`, 7 bancos y `CalculatorCard`) a `next/image` junto con canonical/OpenGraph/JSON-LD en las 5 páginas institucionales consolida LCP, CLS e indexación técnica.
- **Cambios realizados**:
  - **Enlazado interno 15/15 calculadoras → artículos (`lib/calculatorGuides.ts`, `CalculatorRelatedGuides.tsx`)**: creado motor de resolución temática por palabras clave y fecha (`resolveCalculatorGuides` + `fetchBlogsPreviewSafe`) que enlaza cada una de las 15 calculadoras hacia 2 subcategorías editoriales relevantes y hasta 3 artículos del blog con evento GA4 `calculator_guide_click`.
  - **Schema `FinancialProduct` en cuentas y tarjetas (`lib/structuredData.ts`)**: ampliado `buildCalculatorJsonLd` con `extraNodes` y creados `buildBankFinancialProductNode` (7 calculadoras bancarias con `interestRate` `QuantitativeValue` en `% EA` desde Sanity), `buildRentabilidadComparisonJsonLd` (`ItemList` de 7 cuentas en `calculadora-de-rentabilidad`) y `buildCardComparisonJsonLd` (`ItemList` de tarjetas con `annualPercentageRate` y `feesAndCommissionsSpecification` en COP en `comparador-de-tarjetas`).
  - **Core Web Vitals (`next/image`) en calculadoras críticas (`BankCalculatorHero.tsx`, `CalculatorCard.tsx`, `4x1000`, `conversor-dolares`, `DolarConversor.tsx`)**: creado componente compartido `BankCalculatorHero` con `<Image priority />` y dimensiones exactas para las 7 calculadoras bancarias (`nu`, `lulo`, `pibank`, `global66`, `bold`, `rappi`, `popular`), y migradas a `next/image` las imágenes de `4x1000`, `conversor-dolares`, banderas de `DolarConversor` y tarjetas de `CalculatorCard`.
  - **Higiene SEO y JSON-LD en 5 páginas institucionales/legales**: añadidos `buildInstitutionalPageMetadata` y `buildInstitutionalPageJsonLd` (`BreadcrumbList` + `AboutPage`/`WebPage`, `canonical` sin `www.`, `locale: "es_CO"`, OpenGraph y Twitter) en `/sobre-nosotros`, `/aviso-legal`, `/politica-de-privacidad`, `/politica-de-cookies` y `/terminos-y-condiciones` (eliminando `"use client"` innecesario en `aviso-legal` y `terminos-y-condiciones`).
  - **Pruebas y validación**: añadida suite `__tests__/calculator-guides.test.ts` (2 pruebas) y ampliada `__tests__/monetization-seo.test.ts` (2 pruebas nuevas). Validado localmente con `npx tsc --noEmit`, `npm run lint`, `npm run test` (7 archivos, 38/38 pruebas pasando) y `npm run build` (50+ rutas compiladas y prerenderizadas sin errores).
- **Archivos tocados**:
  - `lib/structuredData.ts`, `lib/calculatorGuides.ts`
  - `components/CommonComponents/CalculatorRelatedGuides.tsx`, `components/CommonComponents/BankCalculatorHero.tsx`
  - `components/CommonComponents/Cards/CalculatorCard.tsx`, `components/DolarConversor/DolarConversor.tsx`
  - Las 15 páginas `app/calculadoras/*/page.tsx` y los 8 `ClientPage` / `Clientpage` (`nu`, `lulo`, `pibank`, `global66`, `bold`, `rappi`, `popular`, `conversor-dolares`)
  - `app/sobre-nosotros/page.tsx`, `app/aviso-legal/page.tsx`, `app/politica-de-privacidad/page.tsx`, `app/politica-de-cookies/page.tsx`, `app/terminos-y-condiciones/page.tsx`
  - `__tests__/calculator-guides.test.ts`, `__tests__/monetization-seo.test.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Mayor páginas/sesión y CTR interno (`calculator_guide_click`) desde calculadoras hacia artículos, mejor LCP/CLS en calculadoras de alto tráfico y cobertura completa de `canonical` + JSON-LD en páginas institucionales y productos financieros.
- **Próximos pasos**: Activar Exp #9 / Exp #10 en cuanto Gerardo confirme tasas vigentes en Sanity `profitability`, comparta links de afiliado/referido y opcionalmente links de pago con tarjeta/PSE; de forma autónoma continuar con Exp #19 (limpieza restante de `<img>` en `Navbar`, `GraphicsTable` y comparador de tarjetas) y Exp #20 (lead magnet CDT vs. cuenta remunerada).

### 2026-11-26 — Experimento #15: Higiene SEO y FAQPage JSON-LD 15/15 en Calculadoras y Experimento #16: Lead Magnet de Deudas/Tarjetas + Embudo B2B hacia `/anunciate`
- **Hipótesis**: Llevar la cobertura de `FAQPage` JSON-LD (respaldada por secciones `<FAQ />` visibles en página) de 1/15 a 15/15 calculadoras y corregir `locale: "es_ES"`, `siteName` erróneos y `canonical` faltantes mejora la elegibilidad de rich snippets y CTR orgánico en Colombia; al mismo tiempo, entregar una plantilla específica de control de tarjetas y salida de deudas (Avalancha vs. Bola de Nieve) aumenta la conversión de leads en crédito/tarjetas y añadir un enlace discreto al Media Kit `/anunciate` en los comparadores capta contactos B2B de fintechs y bancos.
- **Cambios realizados**:
  - *(Sincronización previa)*: detectado el PR #25 (`2026-11-25`) aún abierto con `revisar-codigo` y Vercel en verde; se completó el merge a `main` antes de crear la rama de hoy.
  - **Higiene SEO 15/15 en calculadoras**: corregidos `locale: "es_CO"` en `4x1000` y `calculadora-de-ahorro`, `siteName: "Monopolombiano"` en `calculadora-de-ahorro`, `bold` y `simulador-de-inversion`, y añadido `alternates.canonical` en `4x1000` y `bold`.
  - **`FAQPage` JSON-LD + FAQ visible en 15/15 calculadoras (`lib/calculatorFaqs.ts`)**: conectadas las FAQ dinámicas de `buildBankPageCopy` al JSON-LD de las 7 calculadoras bancarias (`nu`, `lulo`, `pibank`, `global66`, `bold`, `rappi`, `popular`), y creadas + renderizadas con `<FAQ />` y `buildCalculatorJsonLd` las preguntas frecuentes colombianas de las 7 calculadoras restantes (`calculadora-de-rentabilidad`, `calculadora-de-credito`, `calculadora-de-ahorro`, `simulador-de-inversion`, `simulador-de-leasing-y-vivienda`, `comparador-de-tarjetas`, `conversor-dolares`).
  - **Lead magnet dedicado de Tarjetas y Deudas (`lib/leadMagnets.ts`, `lib/emails.ts`, `lib/articleCta.ts`)**: creada plantilla `.csv` UTF-8 BOM `plan-salida-deudas-y-tarjetas-colombia` (inventario de tarjetas, cuota de manejo, fecha de corte, plan Avalancha vs. Bola de Nieve y checklist de compra de cartera), conectada a `credito`, `comparador-tarjetas`, artículos/subcategorías `deuda-tarjetas` y entrega automática por correo en `resolveLeadMagnetForSource`.
  - **Embudo B2B hacia `/anunciate` (`B2bSponsorNotice.tsx`)**: creado componente reutilizable con evento GA4 `b2b_media_kit_click` e integrado en `BankAffiliateCta.tsx` (las 7 calculadoras bancarias), `calculadora-de-rentabilidad` y `comparador-de-tarjetas`.
  - **Pruebas y validación**: ampliadas `__tests__/monetization-seo.test.ts` y `__tests__/article-cta.test.ts`. Validado localmente con `npx tsc --noEmit`, `npm run lint`, `npm run test` (6 archivos, 34/34 pruebas pasando) y `npm run build`.
- **Archivos tocados**:
  - `lib/calculatorFaqs.ts`, `lib/leadMagnets.ts`, `lib/emails.ts`, `lib/articleCta.ts`
  - `components/CommonComponents/B2bSponsorNotice.tsx`, `components/CommonComponents/BankAffiliateCta.tsx`
  - Las 14 páginas `app/calculadoras/*/page.tsx` actualizadas (`4x1000`, `bold`, `nu`, `lulo`, `pibank`, `global66`, `rappi`, `popular`, `calculadora-de-rentabilidad`, `calculadora-de-credito`, `calculadora-de-ahorro`, `simulador-de-inversion`, `simulador-de-leasing-y-vivienda`, `comparador-de-tarjetas`, `conversor-dolares`)
  - Los 7 `ClientPage` / `Clientpage` con `<FAQ />` y/o `<B2bSponsorNotice />`
  - `__tests__/monetization-seo.test.ts`, `__tests__/article-cta.test.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Rich snippets de `FAQPage` en 15/15 calculadoras, mayor tasa de conversión `lead_signup` / `lead_magnet_download` en crédito/tarjetas y primeros clics `b2b_media_kit_click` hacia `/anunciate`.
- **Próximos pasos**: Ejecutar Exp #17 (enlazado interno calculadoras ↔ artículos + `FinancialProduct`), y activar Exp #9 / Exp #10 en cuanto Gerardo comparta links de afiliado/referido, confirmación de tasas `profitability` y opcionalmente links de pago con tarjeta/PSE.

### 2026-11-25 — Experimento #13: Higiene SEO y JSON-LD en las 18 subcategorías del blog y Experimento #14: CTAs de Conversión en Home y Subcategorías
- **Hipótesis**: Corregir errores críticos de SEO en las 18 subcategorías editoriales (`Mi Sitio Web`, `Monopolombianos`, `www.`, URL equivocada en `educacion-financiera`, `locale: "es_ES"` y `type: "article"`, ausencia de `canonical` y JSON-LD) mejora la indexación y el CTR en Google Colombia; al mismo tiempo, exponer accesos directos al comparador de rentabilidad `#1` y `/recursos` desde el Home y añadir un CTA contextual en cada subcategoría convierte el tráfico de exploración en leads y clics hacia herramientas de mayor valor.
- **Cambios realizados**:
  - **Higiene SEO y JSON-LD en las 18 subcategorías (`lib/structuredData.ts` + `components/CategoryHub/SubcategoryPageView.tsx`)**: ampliado `buildCollectionPageJsonLd` para soportar `parent` (emitiendo `BreadcrumbList` de 3 niveles: `Inicio` → sección → subcategoría, `CollectionPage` e `ItemList` con los artículos de la categoría) y creado `buildSubcategoryMetadata` con `canonical` sin `www.`, `locale: "es_CO"`, `type: "website"` y título limpio sin duplicación. Corregidos títulos rotos (`"Impuestos | Mi Sitio Web"`, `"Regulaciones | Monopolombianos"`), URL errónea en `educacion-financiera` y `categoryLabel` copiado en `tips-financieros`.
  - **CTA contextual en las 18 subcategorías (`lib/articleCta.ts` + `SubcategoryConversionCta.tsx`)**: añadida función compartida `resolveSubcategoryCta` (mapeando las 18 subcategorías a su calculadora exacta — incluyendo `calculadora-de-ahorro` para ahorro/compras —, lead magnet descargable vía `/api/files/[slug]` y oferta de `/recursos`) e integrada en `SubcategoryPageView.tsx` con eventos GA4 (`category_cta_click`, `product_cta_click`, `lead_signup`, `lead_magnet_download`), separada de bloques AdSense.
  - **CTAs de conversión en Home (`IntroductionSection.tsx`, `Simulators.tsx`, `HomeConversionBar.tsx`)**: agregadas tarjetas directas en Home hacia **Mejor Cuenta Hoy** (`/calculadoras/calculadora-de-rentabilidad`) y **Recursos y Asesoría PRO** (`/recursos`), más barra de atajos debajo del carrusel de simuladores con tracking GA4 (`home_cta_click`, `product_cta_click`).
  - **Pruebas y validación**: ampliadas `__tests__/monetization-seo.test.ts` y `__tests__/article-cta.test.ts`. Validado localmente con `npx tsc --noEmit`, `npm run lint`, `npm run test` (6 archivos, 33/33 pruebas pasando) y `npm run build` (50+ rutas compiladas y prerenderizadas sin errores).
- **Archivos tocados**:
  - `lib/structuredData.ts`, `lib/articleCta.ts`
  - `components/CategoryHub/SubcategoryPageView.tsx`, `components/CommonComponents/SubcategoryConversionCta.tsx`
  - `components/Home/HomeConversionBar.tsx`, `components/Simulators/Simulators.tsx`, `components/IntroductionSection/IntroductionSection.tsx`
  - Las 18 subcategorías `app/economia-hoy/*/page.tsx`, `app/finanzas-personales/*/page.tsx` y `app/tips-financieros/*/page.tsx`
  - `__tests__/monetization-seo.test.ts`, `__tests__/article-cta.test.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Mayor indexación y rich breadcrumbs en Google Colombia para las 18 subcategorías, incremento de clics `home_cta_click` / `category_cta_click` hacia `/calculadoras/calculadora-de-rentabilidad` y `/recursos`, y nuevos leads captados directamente desde páginas de categoría.
- **Próximos pasos**: Ejecutar Exp #15 (auditoría `es_CO` / `canonical` / `FAQPage` en las 15 calculadoras) y activar Exp #9 / Exp #10 en cuanto Gerardo comparta links de afiliado/referido, confirmación de tasas `profitability` y opcionalmente links de pago con tarjeta/PSE.

### 2026-11-24 — Experimento #11: CTA Contextual en Artículos del Blog y Experimento #12: Cobertura 15/15 de Calculadoras (`conversor-dolares`) + Higiene SEO/JSON-LD en Hubs
- **Hipótesis**: Conectar los artículos editoriales (`economia-hoy`, `finanzas-personales`, `tips-financieros`) con la calculadora exacta del tema, un lead magnet descargable y una oferta de `/recursos` convierte el tráfico orgánico de lectura en leads y usuarios activos de herramientas; además, cerrar la brecha de `conversor-dolares` (la única calculadora sin CTA de lead magnet) y corregir metadata/JSON-LD en Home y hubs principales mejora el rastreo e indexación en Google Colombia.
- **Cambios realizados**:
  - **CTA contextual en artículos del blog (`lib/articleCta.ts` + `ArticleConversionCta.tsx`)**: creada resolución temática por categoría/título/slug (`vivienda`, `impuestos`, `deuda-tarjetas`, `divisas`, `inversion`, `rentabilidad`) que muestra al pie del artículo (antes de `Articulos relacionados`, sin competir con bloques AdSense) un botón directo a la calculadora afín, captura inline de correo conectada a `/api/subscribe` con descarga automática vía `/api/files/[slug]`, enlace contextual a `/recursos` y eventos GA4 (`article_calculator_click`, `lead_signup`, `lead_magnet_download`, `product_cta_click`). Integrado en `app/economia-hoy/[slug]/Clientpage.tsx`, `app/finanzas-personales/[slug]/Clientpage.tsx` y `app/tips-financieros/[slug]/Clientpage.tsx`.
  - **Helper compartido de descarga (`lib/leadMagnetClient.ts`)**: extraída la lógica compartida de suscripción + descarga + tracking GA4 usada tanto por `CalculatorResultCta.tsx` como por `ArticleConversionCta.tsx`.
  - **Cobertura 15/15 en calculadoras (`conversor-dolares`)**: añadido perfil `"conversor-dolares"` en `lib/leadMagnets.ts` e integrado `<CalculatorResultCta calculatorId="conversor-dolares" />` en `app/calculadoras/conversor-dolares/Clientpage.tsx` encima de AdSense.
  - **Higiene SEO y JSON-LD en Home y hubs (`lib/structuredData.ts`)**: añadidos `buildWebSiteJsonLd` y `buildCollectionPageJsonLd`. Corregidos `siteName: "Monopolombiano"`, `locale: "es_CO"`, `type: "website"`, URL sin `www` y `alternates.canonical` en `app/economia-hoy/page.tsx`, `app/finanzas-personales/page.tsx` y `app/calculadoras/page.tsx`, e inyectado `<JsonLd>` en `app/page.tsx`, `app/calculadoras/page.tsx`, `app/economia-hoy/page.tsx`, `app/finanzas-personales/page.tsx` y `app/tips-financieros/page.tsx`.
  - **Pruebas y validación**: añadida suite `__tests__/article-cta.test.ts` (4 pruebas) y ampliada `__tests__/monetization-seo.test.ts` (8 pruebas). Validado localmente con `npx tsc --noEmit`, `npm run lint`, `npm run test` (6 archivos, 31/31 pruebas pasando) y `npm run build`.
- **Archivos tocados**:
  - `lib/leadMagnetClient.ts`, `lib/articleCta.ts`, `lib/leadMagnets.ts`, `lib/structuredData.ts`
  - `components/CommonComponents/ArticleConversionCta.tsx`, `components/CommonComponents/CalculatorResultCta.tsx`
  - `app/economia-hoy/[slug]/Clientpage.tsx`, `app/finanzas-personales/[slug]/Clientpage.tsx`, `app/tips-financieros/[slug]/Clientpage.tsx`
  - `app/calculadoras/conversor-dolares/Clientpage.tsx`
  - `app/page.tsx`, `app/calculadoras/page.tsx`, `app/economia-hoy/page.tsx`, `app/finanzas-personales/page.tsx`, `app/tips-financieros/page.tsx`
  - `__tests__/article-cta.test.ts`, `__tests__/monetization-seo.test.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Primeros clics medidos desde artículos hacia calculadoras (`article_calculator_click`), incremento de leads captados desde contenido editorial (`lead_signup` / `lead_magnet_download`) y mayor CTR hacia `/recursos` desde las 15/15 calculadoras.
- **Próximos pasos**: Ejecutar Exp #13 (auditoría SEO y JSON-LD en las 18 subcategorías del blog + acceso destacado en Home) y activar Exp #9 / Exp #10 en cuanto Gerardo comparta links de afiliado/referido y opcionalmente pasarela de tarjeta/PSE.

### 2026-11-23 — Experimento #7: Media Kit B2B (`/anunciate` + `/api/anunciate`) y Experimento #8: Ranking cruzado "Mejor cuenta hoy" con Retención y 4x1000
- **Hipótesis**: Lanzar una página B2B dedicada (`/anunciate`) con formatos comerciales en COP y formulario de contacto directo abre la línea de patrocinios con fintechs y neobancos en Colombia, mientras que transformar `/calculadoras/calculadora-de-rentabilidad` de un listado estático a un comparador cruzado ordenado automáticamente por ganancia neta (con retención del 7% y 4x1000 opcional) retiene más tiempo al usuario y canaliza clics hacia cada simulador y enlaces de afiliado.
- **Cambios realizados**:
  - **Media Kit B2B (`/anunciate` + `/api/anunciate`)**: creados `lib/anunciate.ts` (4 formatos comerciales en COP: patrocinio en calculadoras `$650.000/mes`, artículo SEO + newsletter `$450.000`, alianza CPA/referidos y paquete lanzamiento 360° `$1.100.000/mes`), `app/anunciate/AnunciateClient.tsx`, `app/anunciate/page.tsx` (metadata SEO, canonical, OpenGraph y JSON-LD `BreadcrumbList` + `WebPage` + `ItemList`) y endpoint `app/api/anunciate/route.ts` que valida, sanitiza URLs con `isSafeExternalUrl`, guarda el contacto sin duplicados en Sanity (`subscriber`) y envía notificación HTML vía Resend. Enlazado en `components/Footer/footer.tsx` y `app/sitemap.ts`.
  - **Comparador cruzado de rentabilidad neta (`lib/profitabilityRanking.ts` + `ProfitabilityRankingComparator`)**: implementado ranking automático de los 7 bancos desde Sanity (`nu`, `lulo`, `pibank`, `bold`, `global66`, `rappi`, `popular`) con selector rápido de capital en COP (`$1M`–`$50M` o monto libre), horizonte (`1`–`24` meses), descuento de retención en la fuente del 7% (`calculatefinalAmountLulo`) y toggle de 4x1000 (`0,4%`) sobre el retiro. Muestra insignia `#1 Mejor hoy`, link a cada calculadora y botón directo de afiliado (`getBankAffiliateConfig`) con evento GA4 `affiliate_click`.
  - **Higiene SEO en `/calculadoras/calculadora-de-rentabilidad`**: corregido `siteName` a `"Monopolombiano"`, añadido Bold en la descripción OpenGraph y agregado `alternates.canonical`.
  - **Pruebas y validación**: añadida suite `__tests__/anunciate-ranking.test.ts` (6 pruebas nuevas). Validado localmente con `npx tsc --noEmit`, `npm run lint`, `npm run test` (4 archivos, 20/20 pruebas pasando) y `npm run build`.
- **Archivos tocados**:
  - `lib/anunciate.ts`, `lib/profitabilityRanking.ts`
  - `app/api/anunciate/route.ts`, `app/anunciate/page.tsx`, `app/anunciate/AnunciateClient.tsx`
  - `components/CommonComponents/Profitability/ProfitabilityRankingComparator.tsx`
  - `app/calculadoras/calculadora-de-rentabilidad/ClientPage.tsx`, `app/calculadoras/calculadora-de-rentabilidad/page.tsx`
  - `components/Footer/footer.tsx`, `app/sitemap.ts`
  - `__tests__/anunciate-ranking.test.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Primeras solicitudes comerciales B2B vía `/api/anunciate` (`b2b_sponsor_inquiry` en GA4) y mayor CTR desde `/calculadoras/calculadora-de-rentabilidad` hacia calculadoras individuales y botones de apertura (`affiliate_click` / `calculator_compare_click`).
- **Próximos pasos**: Ejecutar Exp #9 en cuanto Gerardo confirme tasas `profitability` y comparta `applyUrl` / links de referido y links de pago colombianos para `/recursos`, o avanzar con Exp #11 (CTAs contextuales dentro de artículos del blog).

### 2026-11-22 — Experimento #5: Copy y ejemplos dinámicos desde Sanity en Rentabilidad y Experimento #6: Soporte de afiliados (`applyUrl` + `affiliate_click`) y embudo en Comparador de Tarjetas
- **Hipótesis**: Eliminar porcentajes y ejemplos mensuales hardcodeados desactualizados (ej. `8.25%` en Nu cuando Sanity tiene `9.30%`, `8%` en Lulo/Popular, `10%` en Bold) y calcularlos dinámicamente desde Sanity aumenta la confianza del usuario en las calculadoras, mientras que preparar `applyUrl` en `cards`, botones de referido con tracking `affiliate_click`, aviso de transparencia y `CalculatorResultCta` en el Comparador de Tarjetas convierte el tráfico de comparación financiera en clics monetizables y leads.
- **Cambios realizados**:
  - **Copy y cálculos 100% dinámicos desde Sanity (`lib/profitabilityCopy.ts`)**: creado helper centralizado (`formatEaRangeLabel`, `formatRentabilidadCardInterest`, `formatSelectedRateLabel`, `estimateMonthlyExample`, `buildBankPageCopy`) conectado al cálculo real de `calculateDailyGrowth`. Reemplazado todo copy estático con tasas viejas en `nu`, `lulo`, `pibank`, `global66`, `bold`, `rappi`, `popular` y `calculadora-de-rentabilidad`, además de corregir el texto duplicado y agregar a Bold en la intro de `calculadora-de-rentabilidad` y limpiar `11%` fijo en OpenGraph de `pibank`.
  - **Infraestructura de afiliados/referidos (`lib/affiliates.ts` + `BankAffiliateCta`)**: creada validación segura de URLs externas (`isSafeExternalUrl`, solo `http:`/`https:`), lectura opcional de variables `NEXT_PUBLIC_AFFILIATE_<BANCO>_URL` y aviso legal de transparencia (`AFFILIATE_DISCLOSURE_TEXT`). Integrado `components/CommonComponents/BankAffiliateCta.tsx` en las 7 calculadoras bancarias con eventos GA4 (`affiliate_click`, `calculator_compare_click`, `product_cta_click`).
  - **Esquema `cards` + embudo en Comparador de Tarjetas**: añadidos `applyUrl` y `ctaLabel` en `studio-nextjs-blog/schemaTypes/cards.ts`, `lib/queries.tsx` y `lib/interface.tsx`. En `app/calculadoras/comparador-de-tarjetas/ClientPage.tsx` se añadió fila `"SOLICITAR / SIGUIENTE PASO:"` (botón `affiliate_click` cuando `applyUrl` existe, o enlace a `/recursos#diagnostico-financiero-1a1` como respaldo), aviso de transparencia, `<CalculatorResultCta calculatorId="comparador-tarjetas" />` (nuevo perfil en `lib/leadMagnets.ts`), corrección de HTML inválido (`<p>` envolviendo `<ul>`) y reubicación de `<AdBanner />` debajo de los CTAs propios. También corregido `locale: "es_CO"` y `canonical` en `comparador-de-tarjetas/page.tsx`.
  - **Pruebas unitarias**: ampliada `__tests__/monetization-seo.test.ts` (14/14 pruebas pasando) cubriendo copy dinámico, ejemplos mensuales y validación anti-XSS de URLs de afiliado. Validado con `npx tsc --noEmit`, `npm run lint`, `npm run test` y `npm run build`.
- **Archivos tocados**:
  - `lib/profitabilityCopy.ts`, `lib/affiliates.ts`, `lib/leadMagnets.ts`, `lib/queries.tsx`, `lib/interface.tsx`
  - `studio-nextjs-blog/schemaTypes/cards.ts`
  - `components/CommonComponents/BankAffiliateCta.tsx`
  - `app/calculadoras/nu/ClientPage.tsx`, `app/calculadoras/lulo/ClientPage.tsx`, `app/calculadoras/pibank/ClientPage.tsx`, `app/calculadoras/pibank/page.tsx`, `app/calculadoras/global66/ClientPage.tsx`, `app/calculadoras/bold/ClientPage.tsx`, `app/calculadoras/rappi/ClientPage.tsx`, `app/calculadoras/popular/ClientPage.tsx`, `app/calculadoras/calculadora-de-rentabilidad/ClientPage.tsx`
  - `app/calculadoras/comparador-de-tarjetas/ClientPage.tsx`, `app/calculadoras/comparador-de-tarjetas/page.tsx`
  - `__tests__/monetization-seo.test.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Mayor retención y confianza en calculadoras bancarias, primeros clics medidos en `affiliate_click` / `calculator_compare_click` / `product_cta_click` y captación de leads desde `comparador-de-tarjetas`.
- **Próximos pasos**: Ejecutar Exp #7 (Media Kit `/anunciate`), pedir a Gerardo confirmación de tasas vigentes en Sanity `profitability` (actualmente actualizadas al `2026-07-09`: Nu 9.30%, Lulo 7.50%–9.25%, Bold 9.50%, Pibank 11.00%, Global66 11.00%, Popular 9.00%, Rappi 9.00%) y links de referido/solicitud (`applyUrl` en `cards` o `NEXT_PUBLIC_AFFILIATE_*_URL`).

### 2026-11-21 — Experimento #3: Lead Magnets en `/api/files/[slug]` + CTAs en Calculadoras y Experimento #4: JSON-LD (`Article`, `WebApplication`, `FAQPage`, `BreadcrumbList`)
- **Hipótesis**: Ofrecer un lead magnet descargable inmediato (plantilla CSV UTF-8 de presupuesto 50/30/20 + control 4x1000 y checklist de vivienda VIS/Leasing) justo debajo de los resultados de las calculadoras captura leads con alta intención sin competir con AdSense, mientras que inyectar JSON-LD válido (`Article`, `WebApplication`, `FAQPage`, `BreadcrumbList`) + canonicals en artículos y las 15 calculadoras incrementa el CTR orgánico en Google Colombia.
- **Cambios realizados**:
  - **Lead magnets reales + fallback en `/api/files/[slug]`**: creado `lib/leadMagnets.ts` con plantillas `.csv` UTF-8 BOM compatibles con Excel y Google Sheets (`guia-presupuesto-50-30-20-colombia` y `checklist-vivienda-vis-colombia`) y actualizado `app/api/files/[slug]/route.ts` para servir primero desde Sanity (`archivo`) cuando exista el documento y usar el generador local integrado como respaldo automático.
  - **CTAs contextuales en calculadoras (`CalculatorResultCta`)**: creado componente reutilizable `components/CommonComponents/CalculatorResultCta.tsx` con captura de correo conectada a `/api/subscribe` (Sanity `subscriber` + alerta Resend), descarga automática del archivo, eventos GA4 (`lead_signup`, `lead_magnet_download`, `product_cta_click`) y enlace contextual a `/recursos`. Integrado debajo de los resultados en 4x1000, crédito, ahorro, leasing y vivienda, simulador de inversión, comparador de rentabilidad y en las calculadoras bancarias (`Profitability` y `TableNu`).
  - **Datos estructurados JSON-LD + higiene canonical**: creados `lib/structuredData.ts` y `components/CommonComponents/JsonLd.tsx`. Inyectado `BreadcrumbList` + `Article` + `alternates.canonical` en `economia-hoy/[slug]`, `finanzas-personales/[slug]` y `tips-financieros/[slug]`, y `BreadcrumbList` + `WebApplication` (+ `FAQPage` en `4x1000`) en las 15 calculadoras; corregidas URLs canonical/OpenGraph erróneas en `calculadora-de-credito` y `lulo`.
  - **Pruebas unitarias**: añadida suite `__tests__/monetization-seo.test.ts` (5 pruebas nuevas) y alias `@` en `vitest.config.ts`. Validado localmente con `npm run test` (12/12 pruebas pasando), `npm run lint`, `npx tsc --noEmit` y `npm run build`.
- **Archivos tocados**:
  - `lib/leadMagnets.ts`, `lib/structuredData.ts`, `vitest.config.ts`, `__tests__/monetization-seo.test.ts`
  - `app/api/files/[slug]/route.ts`, `components/CommonComponents/CalculatorResultCta.tsx`, `components/CommonComponents/JsonLd.tsx`
  - `components/4x1000/Calculator.tsx`, `components/CommonComponents/Profitability/Profitability.tsx`, `components/nu/Table.tsx`
  - `app/calculadoras/calculadora-de-credito/ClientPage.tsx`, `app/calculadoras/calculadora-de-ahorro/ClientPage.tsx`, `app/calculadoras/simulador-de-leasing-y-vivienda/ClientPage.tsx`, `app/calculadoras/calculadora-de-rentabilidad/ClientPage.tsx`, `app/calculadoras/simulador-de-inversion/ClientPage.tsx`
  - `app/economia-hoy/[slug]/page.tsx`, `app/finanzas-personales/[slug]/page.tsx`, `app/tips-financieros/[slug]/page.tsx`
  - Las 15 páginas `app/calculadoras/*/page.tsx`, `MONETIZATION_LOG.md`
- **Métrica esperada**: Incremento en la tasa de conversión visitante → suscriptor desde calculadoras (`lead_magnet_download` y `lead_signup` en GA4), tráfico hacia `/recursos` (`product_cta_click`) y mejor elegibilidad de rich snippets en resultados de Google Colombia.
- **Próximos pasos**: Opcionalmente subir versiones `.xlsx` en Sanity `archivo` con los mismos slugs (`guia-presupuesto-50-30-20-colombia`, `checklist-vivienda-vis-colombia`) y continuar con Exp #5 (actualizar tasas `profitability` en Sanity y eliminar porcentajes hardcodeados).

### 2026-11-20 — Persistencia de Suscriptores en Sanity + Experimento #2: Vitrina `/recursos` (Plantillas PRO + Diagnóstico 1-a-1)
- **Hipótesis**: Persistir todos los suscriptores y leads en Sanity sin duplicados asegura una base propia reutilizable para futuras campañas, mientras que lanzar una vitrina dedicada en `/recursos` con precios claros en COP (plantillas de $39.000 COP y diagnóstico 1-a-1 de $110.000 COP) y solicitud directa captura intención de compra real desde el tráfico orgánico y las calculadoras.
- **Cambios realizados**:
  - **Esquema `subscriber` y deduplicación en Sanity**: creado esquema `subscriber` en Sanity Studio (`email`, `name`, `source`, `sources`, `interest`, `status`, `createdAt`, `lastSeenAt`) y helper `upsertSubscriber` con `_id` determinístico SHA-256 + consulta previa para actualizar fuentes sin crear duplicados.
  - **Actualización de `/api/subscribe` y `NewsletterForm`**: ahora persiste en Sanity antes de enviar la alerta por Resend e informa cuando un correo ya estaba registrado (`alreadySubscribed`).
  - **Vitrina `/recursos` + `/api/recursos`**: catálogo centralizado en COP (`Plantilla Maestra de Finanzas Personales Colombia` $39.000, `Kit Comprador de Vivienda VIS / No VIS y Leasing` $39.000, `Diagnóstico Financiero 1-a-1` $110.000), formulario de reserva rápida conectado a Sanity (`subscriber`) + notificación Resend, tracking GA4 (`product_cta_click`, `service_inquiry`), datos estructurados JSON-LD (`BreadcrumbList`, `ItemList`, `Product`, `Service`) y enlace en Navbar, Footer y `sitemap.xml`.
  - **Pruebas unitarias**: añadidas pruebas en `__tests__/subscribers.test.ts` para normalización, deduplicación en Sanity y catálogo de `/recursos`.
- **Archivos tocados**:
  - `studio-nextjs-blog/schemaTypes/subscriber.ts`, `studio-nextjs-blog/schemaTypes/index.ts`
  - `lib/subscribers.ts`, `lib/recursos.ts`
  - `app/api/subscribe/route.ts`, `app/api/recursos/route.ts`
  - `app/recursos/page.tsx`, `app/recursos/RecursosClient.tsx`
  - `components/Footer/NewsletterForm.tsx`, `components/Footer/footer.tsx`
  - `components/Navbar/Navbar.tsx`, `components/Navbar/DesktopMenu.tsx`
  - `app/sitemap.ts`, `__tests__/subscribers.test.ts`, `MONETIZATION_LOG.md`
- **Métrica esperada**: 100% de los leads de newsletter y `/recursos` almacenados sin duplicados en Sanity + primeros clics `product_cta_click` y solicitudes `service_inquiry` medidos en GA4 y notificados por correo.
- **Próximos pasos**: Ejecutar Exp #3 (lead magnet descargable real vía `/api/files/[slug]` + CTAs contextuales debajo de los resultados de las calculadoras) y conectar links de pago colombianos (Wompi / Bold / Mercado Pago / Hotmart) en `/recursos` en cuanto Gerardo los comparta.

### 2026-11-19 — Experimento #1: Captura de Leads en Footer + Tracking GA4 + Higiene SEO (Prueba Inicial)
- **Hipótesis**: Activar el botón muerto `SUSCRÍBETE` del footer con un formulario real de captura de leads + instrumentar eventos en GA4 + corregir metadata/sitemap rotos establece la base de medición y captación sin afectar rendimiento.
- **Cambios implementados**:
  - `lib/gtag.ts`: añadido helper `trackEvent(action, params)` para eventos personalizados de GA4.
  - `app/api/subscribe/route.ts`: endpoint `POST /api/subscribe` con validación de correo, sanitización HTML y notificación inmediata a `EMAIL_TO` vía Resend.
  - `components/Footer/NewsletterForm.tsx` y `components/Footer/footer.tsx`: formulario funcional inline en reemplazo del botón sin acción + evento GA4 `lead_signup` + actualización de copyright a `2026`.
  - `app/calculadoras/nu/ClientPage.tsx`: eliminada exportación inválida de `metadata` dentro de componente cliente (`https://tusitio.com/nu-colombia`).
  - `app/tips-financieros/page.tsx`: corregidos `url`, `siteName`, `locale` (`es_CO`) y añadido `canonical`.
  - `app/sitemap.ts`: añadida la calculadora faltante `simulador-de-inversion`.
- **Métrica objetivo**: primeros leads captados vía `POST /api/subscribe` y evento `lead_signup` visible en GA4.
- **Estado**: En producción tras validación completa (`lint`, `test`, `build`).
