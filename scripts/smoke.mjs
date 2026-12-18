import { JSDOM, VirtualConsole } from "jsdom";
const base = "http://127.0.0.1:8099/";
const pages = ["index.html","shop.html","product.html?slug=zafaran-sargol-ghaenat","cart.html","checkout.html","order.html","contact.html","about.html","login.html","admin.html"];
for (const page of pages) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", (e) => { const m = e.message || ""; if (!/Could not load (link|script|img)/.test(m)) errors.push(m); });
  vc.on("error", (m) => errors.push("console.error: " + m));
  let dom;
  try {
    dom = await JSDOM.fromURL(base + page, { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: vc });
  } catch (e) { console.log(page, "LOAD FAIL", e.message); continue; }
  await new Promise((r) => setTimeout(r, 800));
  const d = dom.window.document, c = (s) => d.querySelectorAll(s).length;
  console.log(`${page.padEnd(40)} prod=${c(".product-card")} cat=${c(".cat-item")} slide=${c(".hero-slide")} nav=${c(".nav-list a")} foot=${c(".footer li a")} title="${(d.querySelector("h1")||{}).textContent?.trim().slice(0,26)||""}" errs=${errors.length}`);
  errors.slice(0,2).forEach((e) => console.log("   !", String(e).slice(0,150)));
  dom.window.close();
}
