import { describe, expect, it } from "vitest";
import {
  compareFreelanceRemittances,
  REMITTANCE_PRESETS,
} from "../lib/remittancesFreelanceHelpers";

describe("Calculadora de Remesas y Pagos Internacionales para Freelancers", () => {
  it("compara Global66, Wise, Payoneer y Giro SWIFT sobre TRM con ventaja clara sobre el banco tradicional", () => {
    const result = compareFreelanceRemittances({
      grossUsdAmount: 2_500,
      trmCop: 4_200,
      frequency: "monthly",
      applyGmf4x1000: true,
      use350UvtExemption: true,
      savingsAccountEaPercent: 10,
    });

    expect(result.grossCopAtTrm).toBe(10_500_000);
    expect(result.channels).toHaveLength(4);
    expect(result.winner.id).not.toBe("traditional_bank");
    expect(result.winner.netReceivedCop).toBeGreaterThan(
      result.traditionalBank.netReceivedCop,
    );
    expect(result.savingsVsTraditionalPerTransferCop).toBeGreaterThan(250_000);
    expect(result.annualSavingsVsTraditionalCop).toBe(
      result.savingsVsTraditionalPerTransferCop * 12,
    );
  });

  it("aplica exención de 350 UVT del 4x1000 en montos bajos y cobra 4x1000 solo sobre el excedente", () => {
    const lowAmount = compareFreelanceRemittances({
      grossUsdAmount: 1_000,
      trmCop: 4_200,
      frequency: "monthly",
      applyGmf4x1000: true,
      use350UvtExemption: true,
    });
    expect(lowAmount.winner.gmf4x1000Cop).toBe(0);

    const highWithoutExemption = compareFreelanceRemittances({
      grossUsdAmount: 1_000,
      trmCop: 4_200,
      frequency: "monthly",
      applyGmf4x1000: true,
      use350UvtExemption: false,
    });
    expect(highWithoutExemption.winner.gmf4x1000Cop).toBeGreaterThan(0);

    const highAboveCap = compareFreelanceRemittances({
      grossUsdAmount: 6_000,
      trmCop: 4_200,
      frequency: "monthly",
      applyGmf4x1000: true,
      use350UvtExemption: true,
    });
    expect(highAboveCap.winner.gmf4x1000Cop).toBeGreaterThan(0);
    expect(highAboveCap.winner.gmf4x1000Cop).toBeLessThan(
      Math.round(highAboveCap.grossCopAtTrm * 0.004),
    );
  });

  it("soporta todos los presets oficiales y permite editar spreads personalizados", () => {
    for (const preset of REMITTANCE_PRESETS) {
      const res = compareFreelanceRemittances({
        grossUsdAmount: preset.grossUsdAmount,
        trmCop: 4_150,
        frequency: preset.frequency,
        applyGmf4x1000: preset.applyGmf4x1000,
        use350UvtExemption: preset.use350UvtExemption,
      });
      expect(res.winner.netReceivedCop).toBeGreaterThan(0);
      expect(res.transfersPerYear).toBe(preset.frequency === "monthly" ? 12 : 1);
    }

    const customWiseWin = compareFreelanceRemittances({
      grossUsdAmount: 2_000,
      trmCop: 4_200,
      frequency: "one_time",
      applyGmf4x1000: false,
      use350UvtExemption: true,
      channels: {
        wise: { fxSpreadPercent: 0.1, percentFee: 0.1, fixedFeeUsd: 0 },
        global66: { fxSpreadPercent: 1.5 },
      },
    });
    expect(customWiseWin.winner.id).toBe("wise");
    expect(customWiseWin.transfersPerYear).toBe(1);
  });
});
