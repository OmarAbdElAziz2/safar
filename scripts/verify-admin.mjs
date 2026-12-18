import puppeteer from "puppeteer-core";
const BASE = (process.argv[2] || "").replace(/\/?$/, "/");
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--hide-scrollbars"] });
const page = await b.newPage();
await page.setViewport({ width: 1440, height: 900 });
const errs = [];
page.on("pageerror", (e) => errs.push(e.message));
const fails = [];
const ok = (l, c, x = "") => { console.log((c ? "PASS " : "FAIL ") + l + (x ? " — " + x : "")); if (!c) fails.push(l); };

await page.goto(BASE + "admin.html", { waitUntil: "networkidle2" });
await page.evaluate(() => localStorage.removeItem("safar.session.v1"));
await page.goto(BASE + "admin.html", { waitUntil: "networkidle2" });
await page.type('#admin-form input[name="email"]', "admin@safar.shop");
await page.type('#admin-form input[name="password"]', "admin1234");
await page.evaluate(() => document.querySelector("#admin-form").requestSubmit());
await page.waitForSelector("#kpis .kpi", { timeout: 20000 });
ok("admin login", true);

/* CREATE product */
await page.evaluate(() => [...document.querySelectorAll("#admin-tabs button")].find((b) => b.dataset.t === "products").click());
await page.waitForSelector("#add-product", { timeout: 10000 });
await page.evaluate(() => document.getElementById("add-product").click());
await page.waitForSelector("#modal:not([hidden]) #modal-form", { timeout: 10000 });
await page.type('#modal-form input[name="name"]', "منتج تجريبي للإدارة");
await page.type('#modal-form input[name="subtitle"]', "عبوة تجريبية 1 غرام");
await page.select('#modal-form select[name="category"]', "saffron");
await page.type('#modal-form input[name="price"]', "490000");
await page.type('#modal-form input[name="stock"]', "12");
await page.evaluate(() => { const imgs = document.querySelectorAll('#modal-body [data-pick] img'); imgs[2].click(); });
await page.evaluate(() => document.querySelector("#modal-form").requestSubmit());
await page.waitForFunction(() => document.body.innerText.includes("منتج تجريبي للإدارة"), { timeout: 15000 });
ok("create product", true);
await page.screenshot({ path: "/downloads/admin-products.png" });

/* EDIT it */
await page.evaluate(() => {
  const row = [...document.querySelectorAll("#admin-body tr")].find((tr) => tr.innerText.includes("منتج تجريبي للإدارة"));
  row.querySelector("[data-edit-product]").click();
});
await page.waitForSelector("#modal:not([hidden])", { timeout: 10000 });
await page.evaluate(() => { document.querySelector('#modal-form input[name="price"]').value = ""; });
await page.type('#modal-form input[name="price"]', "525000");
await page.evaluate(() => document.querySelector("#modal-form").requestSubmit());
await page.waitForFunction(() => document.body.innerText.includes("٥٢٥٬٠٠٠"), { timeout: 15000 });
ok("edit product persists new price", true);

/* validation rejects bad input */
await page.evaluate(() => document.getElementById("add-product").click());
await page.waitForSelector("#modal:not([hidden])", { timeout: 10000 });
await page.type('#modal-form input[name="name"]', "بلا سعر");
await page.evaluate(() => document.querySelector("#modal-form").requestSubmit());
const errShown = await page.evaluate(() => { const e = document.getElementById("modal-err"); return e && e.className.includes("err") && e.textContent.length > 3; });
ok("validation blocks save without price/image", errShown);
await page.evaluate(() => document.getElementById("modal-cancel").click());

/* DELETE it */
await page.evaluate(() => {
  const row = [...document.querySelectorAll("#admin-body tr")].find((tr) => tr.innerText.includes("منتج تجريبي للإدارة"));
  row.querySelector("[data-del-product]").click();
});
await page.waitForSelector("#confirm:not([hidden])", { timeout: 10000 });
await page.evaluate(() => document.getElementById("confirm-yes").click());
await page.waitForFunction(() => !document.body.innerText.includes("منتج تجريبي للإدارة"), { timeout: 15000 });
ok("delete product removes it", true);

/* branch + review + category create */
await page.evaluate(() => [...document.querySelectorAll("#admin-tabs button")].find((b) => b.dataset.t === "branches").click());
await page.waitForSelector("#add-branch", { timeout: 10000 });
await page.evaluate(() => document.getElementById("add-branch").click());
await page.waitForSelector("#modal:not([hidden])", { timeout: 10000 });
await page.type('#modal-form input[name="city"]', "يزد");
await page.type('#modal-form input[name="name"]', "فرع بازار خان");
await page.type('#modal-form textarea[name="address"]', "شارع قيام، بازار خان، مبنى 12");
await page.type('#modal-form input[name="phone"]', "035-36221100");
await page.type('#modal-form input[name="hours"]', "9 إلى 20");
await page.evaluate(() => document.querySelector("#modal-form").requestSubmit());
await page.waitForFunction(() => document.body.innerText.includes("فرع بازار خان"), { timeout: 15000 });
ok("create branch", true);

/* settings */
await page.evaluate(() => [...document.querySelectorAll("#admin-tabs button")].find((b) => b.dataset.t === "settings").click());
await page.waitForSelector("#settings-form", { timeout: 10000 });
await page.evaluate(() => { document.querySelector('#settings-form input[name="phone"]').value = ""; });
await page.type('#settings-form input[name="phone"]', "021-91009999");
await page.evaluate(() => document.querySelector("#settings-form").requestSubmit());
await new Promise((r) => setTimeout(r, 900));
await page.goto(BASE + "index.html", { waitUntil: "networkidle2" });
await new Promise((r) => setTimeout(r, 700));
const sitePhone = await page.evaluate(() => (document.querySelector(".topbar") || {}).innerText || "");
ok("settings change reaches the site header", sitePhone.includes("٩١٠٠٩٩٩٩") || sitePhone.includes("91009999"), sitePhone.replace(/\n/g, " ").slice(0, 60));
const credit = await page.evaluate(() => {
  const el = [...document.querySelectorAll(".footer-bottom span")].find((x) => x.textContent.includes("تصميم وتطوير"));
  return el ? { text: el.textContent.trim(), links: el.querySelectorAll("a").length } : null;
});
ok("footer credit is plain text, first name only", Boolean(credit && credit.text.includes("تصميم وتطوير: عمر") && credit.links === 0), JSON.stringify(credit));
const branchOnContact = await (async () => {
  await page.goto(BASE + "contact.html", { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 700));
  return page.evaluate(() => document.body.innerText.includes("فرع بازار خان"));
})();
ok("new branch appears on the contact page", branchOnContact);
ok("no page errors", errs.length === 0, errs.slice(0, 3).join(" | "));
await b.close();
console.log(fails.length ? "RESULT: FAIL — " + fails.join(" | ") : "RESULT: PASS");
process.exit(fails.length ? 1 : 0);
