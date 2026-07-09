import { describe, expect, it } from "vitest";
import { bridgeConfigFromEnv } from "../../src/core/config.js";

describe("bridgeConfigFromEnv", () => {
  it("undefined si la bandera no está o está apagada", () => {
    expect(bridgeConfigFromEnv({})).toBeUndefined();
    expect(bridgeConfigFromEnv({ SUPERMERCADOS_BROWSER_BRIDGE: "0" })).toBeUndefined();
    expect(
      bridgeConfigFromEnv({ SUPERMERCADOS_BROWSER_BRIDGE: "false" })
    ).toBeUndefined();
  });

  it("chrome por defecto con 1/true/chrome", () => {
    for (const v of ["1", "true", "chrome"]) {
      expect(bridgeConfigFromEnv({ SUPERMERCADOS_BROWSER_BRIDGE: v })?.channel).toBe(
        "chrome"
      );
    }
  });

  it("chromium => sin channel (Chromium de Playwright)", () => {
    const cfg = bridgeConfigFromEnv({ SUPERMERCADOS_BROWSER_BRIDGE: "chromium" });
    expect(cfg).toBeDefined();
    expect(cfg?.channel).toBeUndefined();
  });

  it("respeta perfil y headless del entorno", () => {
    const cfg = bridgeConfigFromEnv({
      SUPERMERCADOS_BROWSER_BRIDGE: "chrome",
      SUPERMERCADOS_CHROME_PROFILE: "/tmp/mi-perfil",
      SUPERMERCADOS_BROWSER_HEADLESS: "1",
    });
    expect(cfg?.userDataDir).toBe("/tmp/mi-perfil");
    expect(cfg?.headless).toBe(true);
  });

  it("perfil dedicado por defecto y headed por defecto", () => {
    const cfg = bridgeConfigFromEnv({ SUPERMERCADOS_BROWSER_BRIDGE: "1" });
    expect(cfg?.userDataDir).toContain(".mcp-supermercados-cl");
    expect(cfg?.headless).toBe(false);
  });
});
