import { MongoMemoryServer } from "mongodb-memory-server";
import { spawn } from "child_process";

const mongo = await MongoMemoryServer.create({ instance: { port: 27018, dbName: "safar_test" } });
const env = { ...process.env, MONGODB_URI: mongo.getUri(), DB_NAME: "safar_test", PORT: "4100", JWT_SECRET: "test" };
const run = (args) => new Promise((res, rej) => {
  const p = spawn(process.execPath, args, { env, stdio: ["ignore", "pipe", "pipe"] });
  let out = ""; p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (out += d));
  p.on("close", (code) => (code === 0 ? res(out) : rej(new Error(out))));
});
console.log(await run(["server/seed.js"]));

const srv = spawn(process.execPath, ["server/index.js"], { env, stdio: ["ignore", "pipe", "pipe"] });
let srvOut = ""; srv.stdout.on("data", (d) => (srvOut += d)); srv.stderr.on("data", (d) => (srvOut += d));
await new Promise((r) => setTimeout(r, 2500));

const B = "http://127.0.0.1:4100/api/safar";
const j = async (p, o = {}) => { const r = await fetch(B + p, { ...o, headers: { "Content-Type": "application/json", ...(o.headers || {}) }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, body: await r.json() }; };
const ok = (l, c, x = "") => console.log((c ? "PASS " : "FAIL ") + l + (x ? " — " + x : ""));

const site = await j("/site");
ok("GET /site", site.body.categories.primary.length === 8 && site.body.featured.length === 6, `cats=${site.body.categories.primary.length} featured=${site.body.featured.length}`);
const list = await j("/products?category=saffron");
ok("GET /products?category", list.body.count === 2, "count=" + list.body.count);
const one = await j("/products/zafaran-sargol-ghaenat");
ok("GET /products/:slug", one.body.product.name === "زعفران سرگل قائنات");
const order = await j("/orders", { method: "POST", body: { items: [{ slug: "zafaran-sargol-ghaenat", qty: 2 }], customer: { name: "تست خریدار", phone: "09121234567", email: "t@t.com", city: "تهران", address: "خیابان آزمون پلاک ۱" }, payment: "online" } });
ok("POST /orders", order.status === 201 && order.body.order.total > 0, order.body.order.code + " " + order.body.order.total);
const track = await j("/orders/" + order.body.order.code);
ok("GET /orders/:code", track.body.order.code === order.body.order.code);
const msg = await j("/messages", { method: "POST", body: { name: "پیام تست", phone: "09351112233", body: "سلام این یک پیام آزمایشی است." } });
ok("POST /messages", msg.status === 201);
const sub = await j("/newsletter", { method: "POST", body: { email: "test@example.com" } });
ok("POST /newsletter", sub.status === 201);
const login = await j("/auth/login", { method: "POST", body: { email: "demo@safar.shop", password: "safar1234" } });
ok("POST /auth/login (demo)", Boolean(login.body.token));
const me = await j("/auth/me", { headers: { "Content-Type": "application/json", Authorization: "Bearer " + login.body.token } });
ok("GET /auth/me", me.body.user.email === "demo@safar.shop");
const denied = await j("/admin/overview", { headers: { Authorization: "Bearer " + login.body.token } });
ok("admin blocked for customer", denied.status === 403, "status=" + denied.status);
const al = await j("/admin/login", { method: "POST", body: { email: "admin@safar.shop", password: "admin1234" } });
ok("POST /admin/login", Boolean(al.body.token));
const ov = await j("/admin/overview", { headers: { Authorization: "Bearer " + al.body.token } });
ok("GET /admin/overview", ov.body.orders.length === 4, "orders=" + ov.body.orders.length + " msgs=" + ov.body.messages.length);
const patch = await j("/admin/orders/" + ov.body.orders[0]._id, { method: "PATCH", headers: { Authorization: "Bearer " + al.body.token }, body: { status: "confirmed" } });
ok("PATCH /admin/orders/:id", patch.body.order.status === "confirmed");
const H = { Authorization: "Bearer " + al.body.token };
const np = await j("/admin/products", { method: "POST", headers: H, body: { name: "محصول تست", category: "saffron", price: 123000, stock: 5, image: "img/honey.jpg" } });
ok("POST /admin/products", np.status === 201 && np.body.product.slug, np.body.product && np.body.product.slug);
const ep = await j("/admin/products/" + np.body.product.slug, { method: "PATCH", headers: H, body: { price: 150000 } });
ok("PATCH /admin/products/:slug", ep.body.product.price === 150000);
const dp = await j("/admin/products/" + np.body.product.slug, { method: "DELETE", headers: H });
ok("DELETE /admin/products/:slug", dp.body.deleted === true);
const nb = await j("/admin/branches", { method: "POST", headers: H, body: { city: "یزد", name: "شعبه تست", address: "خیابان تست پلاک ۱", phone: "035-36220000" } });
ok("POST /admin/branches", nb.status === 201);
const db = await j("/admin/branches/" + nb.body.branch.id, { method: "DELETE", headers: H });
ok("DELETE /admin/branches/:id", db.body.deleted === true);
const st = await j("/admin/settings", { method: "PATCH", headers: H, body: { phone: "021-91007777" } });
ok("PATCH /admin/settings", st.body.settings.phone === "021-91007777");
const site2 = await j("/site");
ok("settings reach GET /site", site2.body.site.phone === "021-91007777");
const ov2 = await j("/admin/overview", { headers: H });
ok("overview carries content collections", Array.isArray(ov2.body.categories) && Array.isArray(ov2.body.reviews) && Boolean(ov2.body.settings));
const html = await fetch("http://127.0.0.1:4100/index.html");
ok("static index served", html.status === 200);

srv.kill(); await mongo.stop();
console.log(srvOut.split("\n").slice(0, 3).join("\n"));
process.exit(0);
