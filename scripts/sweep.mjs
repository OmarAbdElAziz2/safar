import puppeteer from "puppeteer-core";
const BASE = process.argv[2];
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--hide-scrollbars"] });
const page = await b.newPage();
const issues = [];
const pages = ["", "shop.html", "product.html?slug=glim-dastbaf", "about.html", "contact.html"];
for (const width of [1440, 1024, 390]) {
  await page.setViewport({ width, height: 900, isMobile: width < 500, deviceScaleFactor: width < 500 ? 2 : 1 });
  for (const p of pages) {
    await page.goto(BASE + p, { waitUntil: "networkidle2", timeout: 45000 });
    // force lazy images to load
    await page.evaluate(async () => {
      await new Promise((res) => {
        let y = 0;
        const step = () => { window.scrollTo(0, y); y += 600; if (y < document.body.scrollHeight + 600) setTimeout(step, 60); else { window.scrollTo(0, 0); setTimeout(res, 400); } };
        step();
      });
    });
    const r = await page.evaluate(() => {
      const badImgs = [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute("src"));
      const blank = [...document.querySelectorAll(".pc-media,.cat-thumb,.promo,.wide-banner,.pd-media,.hero-slide")].filter((el) => {
        const img = el.querySelector("img");
        return !img || !img.complete || img.naturalWidth === 0;
      }).length;
      const clipped = [];
      document.querySelectorAll("h1,h2,h3,h4,p,span,b,a,div,td,th").forEach((el) => {
        if (el.scrollWidth > el.clientWidth + 3 && el.clientWidth > 0 && getComputedStyle(el).overflow === "visible" && el.children.length === 0) {
          clipped.push(el.className + " :: " + (el.textContent || "").trim().slice(0, 28));
        }
      });
      const overX = [...document.querySelectorAll("body *")].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > window.innerWidth + 3 || r.left < -3) && getComputedStyle(el).position !== "fixed";
      }).slice(0, 4).map((el) => (el.className || el.tagName) + " right=" + Math.round(el.getBoundingClientRect().right));
      return { badImgs, blank, clipped: clipped.slice(0, 5), overX, docW: document.documentElement.scrollWidth, winW: window.innerWidth, imgs: document.images.length };
    });
    const label = `${width}px ${p || "index.html"}`;
    const bad = r.badImgs.length || r.blank || r.clipped.length || r.overX.length || r.docW > r.winW + 2;
    console.log(`${bad ? "!!" : "ok"} ${label} imgs=${r.imgs} bad=${r.badImgs.length} blank=${r.blank} docW=${r.docW}/${r.winW}${bad ? " " + JSON.stringify({ bad: r.badImgs.slice(0, 3), clipped: r.clipped, over: r.overX }) : ""}`);
    if (bad) issues.push(label);
  }
  await page.goto(BASE, { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: `/downloads/sweep-${width}.png`, fullPage: true });
}
await b.close();
console.log(issues.length ? "ISSUES: " + issues.join(", ") : "SWEEP CLEAN");
