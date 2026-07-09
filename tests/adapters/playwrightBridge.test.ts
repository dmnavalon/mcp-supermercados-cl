import { describe, expect, it } from "vitest";
import { PlaywrightBridge } from "../../src/adapters/playwrightBridge.js";

/**
 * Playwright es opcional y NO va en las dependencies del paquete (solo como
 * devDependency para poder usar el puente localmente). Si el consumidor del
 * paquete publicado no lo instaló, el puente debe fallar con un mensaje que
 * explique cómo habilitarlo (y no con un ReferenceError críptico).
 *
 * Ese caso solo es verificable cuando Playwright REALMENTE no está resoluble;
 * donde sí está instalado (dev local, CI con devDeps) intentar `evaluate`
 * lanzaría un navegador real, así que ahí se omite.
 */
const playwrightInstalled = await import("playwright")
  .then(() => true)
  .catch(() => false);

describe("PlaywrightBridge sin Playwright instalado", () => {
  it.skipIf(playwrightInstalled)(
    "lanza un error guía al intentar evaluar",
    async () => {
      const bridge = new PlaywrightBridge({ userDataDir: "/tmp/perfil-inexistente" });
      await expect(bridge.evaluate("/", "1 + 1")).rejects.toThrow(
        /Playwright no está instalado/
      );
    }
  );

  it("construye sin lanzar (el navegador se inicia perezosamente)", () => {
    expect(() => new PlaywrightBridge({ userDataDir: "/tmp/x" })).not.toThrow();
  });
});
