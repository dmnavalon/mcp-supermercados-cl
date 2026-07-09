import { homedir } from "node:os";
import { join } from "node:path";

/**
 * Configuración del puente de navegador (Playwright) para las cadenas con
 * antibot (Líder/Tottus). Se activa por entorno; sin activar, el servidor
 * mantiene el flujo manual (browserSnippet + browserHtml).
 *
 * Env:
 * - SUPERMERCADOS_BROWSER_BRIDGE: habilita y elige el navegador.
 *     "chrome" | "1" | "true"  -> Chrome instalado (mejor para pasar el antibot)
 *     "chromium"                -> Chromium de Playwright
 *     "msedge"                  -> Edge instalado
 *     ausente / "0" / "false"   -> deshabilitado
 * - SUPERMERCADOS_CHROME_PROFILE: carpeta del perfil persistente. Por defecto
 *     ~/.mcp-supermercados-cl/chrome-profile (perfil dedicado, NO el de tu
 *     Chrome diario, para no chocar con el lock del perfil). La primera vez
 *     inicia sesión en super.lider.cl / tottus.cl en esa ventana; las cookies
 *     que pasan el antibot quedan persistidas para las siguientes búsquedas.
 * - SUPERMERCADOS_BROWSER_HEADLESS: "1"/"true" corre sin ventana (default:
 *     con ventana, que gatilla menos antibots).
 */
export interface BridgeConfig {
  userDataDir: string;
  /** channel de Playwright; undefined = Chromium propio de Playwright. */
  channel?: "chrome" | "msedge";
  headless: boolean;
}

function isTrue(v: string | undefined): boolean {
  return v === "1" || v?.toLowerCase() === "true";
}

/** Config del puente si está habilitado por entorno; undefined si no. */
export function bridgeConfigFromEnv(env = process.env): BridgeConfig | undefined {
  const flag = env.SUPERMERCADOS_BROWSER_BRIDGE?.trim().toLowerCase();
  if (!flag || flag === "0" || flag === "false") return undefined;

  const channel: BridgeConfig["channel"] | undefined =
    flag === "chromium" ? undefined : flag === "msedge" ? "msedge" : "chrome";

  return {
    userDataDir:
      env.SUPERMERCADOS_CHROME_PROFILE?.trim() ||
      join(homedir(), ".mcp-supermercados-cl", "chrome-profile"),
    ...(channel ? { channel } : {}),
    headless: isTrue(env.SUPERMERCADOS_BROWSER_HEADLESS),
  };
}
