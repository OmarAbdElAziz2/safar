/* Arabic pass: rendered-copy audit + footer credit + screenshots, at 1440 and 390. */
import puppeteer from "puppeteer-core";
const BASE = (process.argv[2] || "").replace(/\/?$/, "/");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--hide-scrollbars"] });
const page = await b.newPage();
const PERSIAN_FORM = /[\u067E\u0686\u0698\u06AF\u06A9\u06CC]/g;         // پ چ ژ گ ک ی
const PERSIAN_WORDS = /(امروز|فروشگاه|سفارش|محصول|دسته|برای|شما|است\b|می‌|های|را\b|صفحه|همه|تماس با ما|درباره ما|سبد خرید|افزودن)/g;
const pages = ["index.html", "shop.html", "product.html?slug=zafaran-sargol-ghaenat", "cart.html", "checkout.html", "order.html", "contact.html", "about.html", "login.html", "admin.html"];
const fails = [];
let totalForm = 0, totalWords = 0;

for (const w of [1440, 390]) {
  await page.setViewport({ width: w, height: 900, isMobile: w < 500, deviceScaleFactor: w < 500 ? 2 : 1 });
  for (const p of pages) {
    await page.goto(BASE + p, { waitUntil: "networkidle2", timeout: 45000 });
    await new Promise((r) => setTimeout(r, 700));
    const r = await page.evaluate(() => ({ text: document.body.innerText, dir: getComputedStyle(document.body).direction, lang: document.documentElement.lang }));
    const form = (r.text.match(/[\u067E\u0686\u0698\u06AF\u06A9\u06CC]/g) || []).length;
    const words = (r.text.match(/(امروز|فروشگاه|سفارش|محصول|دسته|برای|شما|است\b|می‌|های|را\b|صفحه|همه|تماس با ما|درباره ما|سبد خرید|افزودن)/g) || []).length;
    totalForm += form; totalWords += words;
    if (form || words) { console.log(`!! ${w}px ${p}: farsi-form=${form} persian-words=${words}`); fails.push(`${w} ${p}`); }
    if (r.dir !== "rtl" || r.lang !== "ar") { console.log(`!! ${w}px ${p}: dir=${r.dir} lang=${r.lang}`); fails.push(`${w} ${p} dir`); }
  }
  /* screenshots: top two screens + footer on the home page */
  await page.goto(BASE, { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 900));
  await page.screenshot({ path: `/downloads/ar-home-${w}.png` });
  await page.evaluate(() => window.scrollTo(0, 900));
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: `/downloads/ar-home2-${w}.png` });
  await page.evaluate(() => { const f = document.querySelector(".footer-bottom"); if (f) f.scrollIntoView({ block: "end" }); else window.scrollTo(0, document.body.scrollHeight); });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: `/downloads/ar-footer-${w}.png` });
}

/* credit in the rendered DOM, on every page */
await page.setViewport({ width: 1440, height: 900 });
let creditPages = 0;
for (const p of pages) {
  await page.goto(BASE + p, { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 500));
  const c = await page.evaluate(() => {
    const a = [...document.querySelectorAll("a")].find((x) => x.getAttribute("href") === "https://github.com/OmarAbdElAziz2" && x.textContent.includes("عمر عبدالعزيز"));
    return a ? { text: a.parentElement.textContent.trim(), href: a.getAttribute("href"), target: a.getAttribute("target"), rel: a.getAttribute("rel") } : null;
  });
  if (c && c.text.includes("تصميم وتطوير")) creditPages++;
  else { console.log("!! credit missing on", p, JSON.stringify(c)); fails.push("credit " + p); }
}
console.log(`credit pages: ${creditPages}/${pages.length}`);
console.log(`farsi-form chars in rendered copy: ${totalForm} | persian words: ${totalWords}`);
console.log(fails.length ? "RESULT: FAIL — " + fails.join(", ") : "RESULT: PASS");
await b.close();
process.exit(fails.length ? 1 : 0);
