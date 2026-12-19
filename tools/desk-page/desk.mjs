// node tools/desk-page/desk.mjs <path to playwright-core's package.json> site/desk.webp : draws desk.html and encodes it as WebP.
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs"; import { fileURLToPath } from "node:url";
const [pkg, out, q = "0.42"] = process.argv.slice(2);
const { chromium } = createRequire(pkg)("playwright-core");
const b = await chromium.launch({ channel: "chrome", headless: true });
const p = await b.newPage({ viewport: { width: 1200, height: 800 } });
await p.goto(new URL("desk.html", import.meta.url).href);
const png = (await p.screenshot()).toString("base64");
const webp = await p.evaluate(async ([s, q]) => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; c.getContext("2d").drawImage(i, 0, 0); return c.toDataURL("image/webp", q).split(",")[1]; }, [png, Number(q)]);
writeFileSync(out, Buffer.from(webp, "base64")); console.log(out, Buffer.from(webp, "base64").length, "bytes"); await b.close();
