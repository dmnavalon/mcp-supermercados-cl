#!/usr/bin/env node
// Abre el perfil persistente del puente (el mismo que usa el server MCP) en una
// ventana de Chrome real y navega a Líder para que resuelvas el antibot
// "Robot or human?" UNA vez. La cookie de PerimeterX queda en el perfil, así
// las búsquedas siguientes del MCP ya pasan sin intervención.
//
// Uso:  node scripts/bridge-login.mjs            (Líder, perfil por defecto)
//       SUPERMERCADOS_CHROME_PROFILE=/ruta node scripts/bridge-login.mjs
//
// Requiere Playwright instalado (npm install playwright).
import { homedir } from "node:os";
import { join } from "node:path";

const profile =
  process.env.SUPERMERCADOS_CHROME_PROFILE ||
  join(homedir(), ".mcp-supermercados-cl", "chrome-profile");
const url = process.argv[2] || "https://super.lider.cl/search?query=arroz";
const WAIT_MS = 180_000;

const { chromium } = await import("playwright");
console.log(`Abriendo Chrome (perfil: ${profile})…`);
const ctx = await chromium.launchPersistentContext(profile, {
  headless: false,
  channel: "chrome",
  args: ["--disable-blink-features=AutomationControlled"],
  ignoreDefaultArgs: ["--enable-automation"],
});
const page = await ctx.newPage();
await page.goto(url, { waitUntil: "domcontentloaded" });
console.log("\n👉 Resuelve el 'Robot or human?' en la ventana. Espero hasta 3 min…\n");
// OJO: la propia página de desafío es un Next.js CON `#__NEXT_DATA__`, así que
// esperar ese selector daría un falso positivo. El único signo confiable de que
// el antibot se superó es que aparezcan nodos de producto y NO el texto del reto.
const deadline = Date.now() + WAIT_MS;
let ok = false;
while (Date.now() < deadline) {
  const html = await page.content();
  if (!html.includes("Robot or human") && html.includes('"__typename":"Product"')) {
    ok = true;
    break;
  }
  await page.waitForTimeout(3000);
}
console.log(
  ok
    ? "✅ Antibot superado (hay productos) y cookie guardada. Ya puedes cerrar."
    : "⚠️ Sigue en el desafío tras el tiempo de espera. Líder (PerimeterX) suele resistir la automatización; usa el modo manual (browserHtml)."
);
await ctx.close();
process.exit(0);
