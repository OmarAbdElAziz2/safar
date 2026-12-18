/* Headless Chrome check against a public URL. Usage: node scripts/verify-live.mjs <base-url> */
import puppeteer from "puppeteer-core";
import fs from "fs";

const BASE = (process.argv[2] || "").replace(/\/?$/, "/");
if (!BASE.startsWith("http")) { console.error("usage: node scripts/verify-live.mjs https://host/path/"); process.exit(1); }
const shot = async (page, name) => { const p = `/downloads/verify-${name}.png`; await page.screenshot({ path: p, fullPage: false }); return p; };
const log = (...a) => console.log(...a);
const fails = [];

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars"]
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("requestfailed", (r) => errors.push("requestfailed: " + r.url().slice(0, 120)));
page.on("response", (r) => { if (r.status() >= 400) errors.push("http" + r.status() + ": " + r.url().slice(0, 120)); });

try {
  /* 1. home */
  await page.goto(BASE, { waitUntil: "networkidle2", timeout: 45000 });
  await page.waitForSelector(".product-card", { timeout: 20000 });
  const home = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll("img")];
    return {
      title: document.title,
      dir: getComputedStyle(document.body).direction,
      products: document.querySelectorAll(".product-card").length,
      cats: document.querySelectorAll(".cat-item").length,
      slides: document.querySelectorAll(".hero-slide").length,
      promos: document.querySelectorAll(".promo").length,
      nav: document.querySelectorAll(".nav-list a").length,
      footerLinks: document.querySelectorAll(".footer li a").length,
      brokenImgs: imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute("src")).slice(0, 6),
      imgCount: imgs.length,
      heroText: (document.querySelector(".hero-copy h1") || {}).textContent,
      firstName: (document.querySelector(".pc-name") || {}).textContent,
      firstPrice: (document.querySelector(".pc-now") || {}).textContent
    };
  });
  log("HOME", JSON.stringify(home));
  if (home.products !== 6) fails.push("home product count " + home.products);
  if (home.dir !== "rtl") fails.push("not rtl");
  if (home.brokenImgs.length) fails.push("broken images: " + home.brokenImgs.join(","));
  await shot(page, "1-home");

  /* 2. product page via click */
  await page.click(".product-card .pc-name");
  await page.waitForSelector(".pd h1", { timeout: 20000 });
  const pd = await page.evaluate(() => ({
    url: location.href,
    name: document.querySelector(".pd h1").textContent,
    price: document.querySelector(".pd-price").textContent.trim(),
    meta: document.querySelectorAll(".pd-meta div").length,
    related: document.querySelectorAll("#related .product-card").length,
    imgOk: (() => { const i = document.querySelector(".pd-media img"); return i && i.naturalWidth > 0; })()
  }));
  log("PRODUCT", JSON.stringify(pd));
  if (!pd.imgOk) fails.push("product image not loaded");
  await shot(page, "2-product");

  /* 3. add to cart */
  await page.click("#q-plus");
  await page.click("#add-btn");
  await new Promise((r) => setTimeout(r, 600));
  const cartCount = await page.evaluate(() => (document.querySelector("[data-cart-count]") || {}).textContent);
  log("CART BADGE", cartCount);

  /* 4. cart page */
  await page.goto(BASE + "cart.html", { waitUntil: "networkidle2" });
  await page.waitForSelector(".cart-line", { timeout: 15000 });
  const cart = await page.evaluate(() => ({
    lines: document.querySelectorAll(".cart-line").length,
    total: (document.querySelector(".sum-row.total span:last-child") || {}).textContent
  }));
  log("CART", JSON.stringify(cart));
  await shot(page, "3-cart");

  /* 5. checkout */
  await page.goto(BASE + "checkout.html", { waitUntil: "networkidle2" });
  await page.waitForSelector("#checkout-form", { timeout: 15000 });
  await page.type('input[name="name"]', "نگار محمدی");
  await page.type('input[name="phone"]', "09121234567");
  await page.type('input[name="email"]', "demo@safar.shop");
  await page.type('textarea[name="address"]', "خیابان ولیعصر، کوچه بهار، پلاک ۱۴، واحد ۳");
  await page.type('input[name="postal"]', "1968714511");
  await shot(page, "4-checkout");
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle2", timeout: 30000 }), page.click("#co-submit")]);
  const orderUrl = page.url();
  await page.waitForSelector(".order-code", { timeout: 15000 });
  const order = await page.evaluate(() => ({
    url: location.href,
    code: (document.querySelector(".order-code") || {}).textContent.trim(),
    total: (document.querySelector(".confirm-lines div:last-child b") || {}).textContent,
    recipient: (document.querySelector(".confirm-lines") || {}).textContent.slice(0, 40)
  }));
  log("ORDER", JSON.stringify(order));
  if (!orderUrl.includes("order.html?code=")) fails.push("checkout did not land on order page");
  await shot(page, "5-order");

  /* 6. admin: login + order visible */
  await page.goto(BASE + "admin.html", { waitUntil: "networkidle2" });
  await page.waitForSelector("#admin-form", { timeout: 15000 });
  await page.type('#admin-form input[name="email"]', "admin@safar.shop");
  await page.type('#admin-form input[name="password"]', "admin1234");
  await Promise.all([page.waitForSelector("#kpis .kpi", { timeout: 20000 }), page.click('#admin-form button[type="submit"]')]);
  const admin = await page.evaluate(() => ({
    kpis: [...document.querySelectorAll(".kpi b")].map((b) => b.textContent),
    rows: document.querySelectorAll("#admin-body tbody tr").length,
    hasCode: document.body.innerText.includes(location.search ? "" : "")
  }));
  const codeInAdmin = await page.evaluate((c) => document.body.innerText.includes(c), order.code);
  log("ADMIN", JSON.stringify({ ...admin, codeInAdmin }));
  if (!codeInAdmin) fails.push("order code not visible in admin");
  await shot(page, "6-admin");

  /* 7. customer login (fresh session) */
  await page.evaluate(() => localStorage.removeItem("safar.session.v1"));
  await page.goto(BASE + "login.html", { waitUntil: "networkidle2" });
  await page.waitForSelector("#login-form", { timeout: 15000 });
  await page.type('#login-form input[name="email"]', "demo@safar.shop");
  await page.type('#login-form input[name="password"]', "safar1234");
  await page.evaluate(() => document.querySelector("#login-form").requestSubmit());
  await page.waitForSelector("#account-card h1", { timeout: 20000 });
  const acct = await page.evaluate(() => ({
    greeting: (document.querySelector("#account-card h1") || {}).textContent,
    orderRows: document.querySelectorAll("#account-card tbody tr").length
  }));
  log("CUSTOMER LOGIN", JSON.stringify(acct));
  await shot(page, "7-account");

  /* 8. shop page + mobile viewport */
  await page.goto(BASE + "shop.html", { waitUntil: "networkidle2" });
  await page.waitForSelector(".shop-grid .product-card", { timeout: 15000 });
  const shop = await page.evaluate(() => ({ cards: document.querySelectorAll(".shop-grid .product-card").length, filters: document.querySelectorAll("#filter-cats a").length }));
  log("SHOP", JSON.stringify(shop));
  await shot(page, "8-shop");

  await page.setViewport({ width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 });
  await page.goto(BASE, { waitUntil: "networkidle2" });
  await page.waitForSelector(".product-card", { timeout: 15000 });
  await shot(page, "9-mobile-home");
  const mobile = await page.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, cards: document.querySelectorAll(".product-card").length }));
  log("MOBILE", JSON.stringify(mobile));
  if (mobile.scrollW > mobile.innerW + 2) fails.push("horizontal overflow on mobile: " + mobile.scrollW + ">" + mobile.innerW);

  const realErrors = errors.filter((e) => !/favicon|fonts\.g/.test(e));
  log("PAGE ERRORS", realErrors.length ? JSON.stringify(realErrors.slice(0, 8)) : "none");
  if (realErrors.length) fails.push(realErrors.length + " page errors");
} catch (e) {
  fails.push("EXCEPTION: " + e.message);
  try { await shot(page, "error"); } catch {}
} finally {
  await browser.close();
}
log(fails.length ? "RESULT: FAIL — " + fails.join(" | ") : "RESULT: PASS");
process.exit(fails.length ? 1 : 0);
