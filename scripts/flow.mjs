import fs from "fs";
import vm from "vm";
const store = new Map();
const localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};
const window = { localStorage, btoa: (s) => Buffer.from(s, "binary").toString("base64"), atob: (s) => Buffer.from(s, "base64").toString("binary") };
window.window = window;
const ctx = vm.createContext({ window, localStorage, btoa: window.btoa, atob: window.atob, console, fetch: undefined, Date, Math, JSON, URLSearchParams, Intl, setTimeout });
for (const f of ["public/js/seed.js", "public/js/api.js"]) vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f });
const API = window.SAFAR_API;
const ok = (label, cond, extra = "") => console.log((cond ? "PASS " : "FAIL ") + label + (extra ? " — " + extra : ""));

const site = await API.getSite();
ok("getSite categories", site.categories.primary.length === 8, site.categories.primary.length + " primary");
ok("featured products", (site.featured || []).length === 6);

const prod = await API.getProduct("zafaran-sargol-ghaenat");
ok("getProduct", prod.product.name === "زعفران سرگل قائنات", prod.product.price);

const order = await API.createOrder({
  items: [{ slug: "zafaran-sargol-ghaenat", qty: 2 }, { slug: "asal-kuhistan", qty: 1 }],
  customer: { name: "نگار محمدی", phone: "09121234567", email: "demo@safar.shop", city: "تهران", address: "خیابان ولیعصر، کوچه بهار، پلاک ۱۴" },
  payment: "online", note: "بسته‌بندی هدیه"
});
ok("createOrder", Boolean(order.order.code), order.order.code + " total=" + order.order.total);
const tracked = await API.getOrder(order.order.code);
ok("getOrder", tracked.order.code === order.order.code);

await API.createMessage({ name: "سعید رحیمی", phone: "09351112233", email: "s@x.com", subject: "سفارش عمده", body: "سلام، برای ۵۰ بسته هدیه قیمت می‌خواستم." });
await API.subscribe("news@example.com");

let bad = null;
try { await API.login("demo@safar.shop", "wrong"); } catch (e) { bad = e; }
ok("login rejects wrong password", Boolean(bad));
const cust = await API.login("demo@safar.shop", "safar1234");
ok("demo login", cust.user.email === "demo@safar.shop");
const me = await API.me(cust.token);
ok("me lists own orders", me.orders.length === 1);

let forbidden = null;
try { await API.adminData(cust.token); } catch (e) { forbidden = e; }
ok("customer token blocked from admin", Boolean(forbidden));
const admin = await API.adminLogin("admin@safar.shop", "admin1234");
const data = await API.adminData(admin.token);
ok("admin sees order", data.orders.length === 1, data.orders[0].code);
ok("admin sees message", data.messages.length === 1);
ok("admin sees subscriber", data.subscribers.length === 1);
ok("admin stats", data.stats.orders === 1 && data.stats.revenue === order.order.total, "rev=" + data.stats.revenue);
await API.adminSetOrderStatus(admin.token, order.order.id, "confirmed");
const after = await API.adminData(admin.token);
ok("status update persists", after.orders[0].status === "confirmed");
const stock = await API.getProduct("zafaran-sargol-ghaenat");
ok("stock decremented", stock.product.stock === 40, "stock=" + stock.product.stock);
