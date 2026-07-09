import { bridgeConfigFromEnv } from "../core/config.js";
import { PlaywrightBridge } from "./playwrightBridge.js";
import type { BrowserBridge } from "./session.js";

/**
 * Une la config de entorno con `PlaywrightBridge` y expone un puente por
 * cadena para las tiendas antibot (Líder/Tottus). Las tools no cambian: los
 * adaptadores reciben este puente y, si está habilitado, buscan por el
 * navegador real (que pasa PerimeterX/403) en vez del fetch que el sitio corta.
 *
 * Un solo contexto Playwright por proceso (el perfil se bloquea si se abre dos
 * veces); cada cadena solo aporta su origen para armar la URL absoluta.
 */
const STORE_ORIGIN: Record<string, string> = {
  lider: "https://super.lider.cl",
  tottus: "https://www.tottus.cl",
};

let shared: PlaywrightBridge | undefined;
let initialized = false;

function sharedBridge(): PlaywrightBridge | undefined {
  if (!initialized) {
    initialized = true;
    const cfg = bridgeConfigFromEnv();
    if (cfg) {
      shared = new PlaywrightBridge({
        userDataDir: cfg.userDataDir,
        ...(cfg.channel ? { channel: cfg.channel } : {}),
        headless: cfg.headless,
      });
    }
  }
  return shared;
}

/**
 * Puente de navegador para una cadena antibot, o undefined si la cadena no lo
 * necesita o el puente no está habilitado por entorno. El adaptador lo usa como
 * fallback automático cuando no le pasan una sesión explícita.
 */
export function browserBridgeFor(store: string): BrowserBridge | undefined {
  const origin = STORE_ORIGIN[store];
  if (!origin) return undefined;
  const bridge = sharedBridge();
  if (!bridge) return undefined;
  return {
    // Ambas cadenas parsean `#__NEXT_DATA__`; esperarlo deja que el antibot
    // (PerimeterX en Líder) resuelva su desafío JS antes de leer el HTML.
    fetchAuthedHtml: (path) =>
      bridge.fetchAuthedHtml(path.startsWith("http") ? path : origin + path, {
        waitForSelector: "#__NEXT_DATA__",
      }),
  };
}

/** Solo para tests: reinicia el estado perezoso del módulo. */
export function resetBrowserBridgeForTests(): void {
  shared = undefined;
  initialized = false;
}
