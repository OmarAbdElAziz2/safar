/* SAFAR data layer — the only place that talks to the API.
   Live API when window.API_BASE is set, seeded module + localStorage otherwise. */
(function () {
  const MOUNT = (window.API_MOUNT || "safar");
  const ROOT = (window.API_BASE || "").replace(/\/+$/, "") ? (window.API_BASE || "").replace(/\/+$/, "") + "/api/" + MOUNT : "";
  const SEED = window.SAFAR_SEED;
  const K = { orders: "safar.orders.v1", messages: "safar.messages.v1", subs: "safar.subs.v1", session: "safar.session.v1", products: "safar.stock.v1" };

  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const USERS = [
    { id: "u-demo", name: "نگار محمدی", email: "demo@safar.shop", password: "safar1234", phone: "0912 345 6789", city: "تهران", address: "خیابان ولیعصر، کوچه بهار، پلاک ۱۴", role: "customer" },
    { id: "u-admin", name: "مدیر فروشگاه", email: "admin@safar.shop", password: "admin1234", phone: "021 9100 6784", role: "admin" }
  ];

  function token(user) {
    return btoa(unescape(encodeURIComponent(JSON.stringify({ id: user.id, email: user.email, role: user.role, name: user.name, exp: Date.now() + 864e5 }))));
  }
  function fromToken(t) {
    try { const o = JSON.parse(decodeURIComponent(escape(atob(t)))); return o.exp > Date.now() ? o : null; } catch (e) { return null; }
  }

  /* ---------- local (seed) catalogue ---------- */
  function stockMap() { return read(K.products, {}); }
  function products() {
    const s = stockMap();
    return SEED.products.map((p) => ({ ...p, stock: s[p.slug] ?? p.stock }));
  }
  function filterProducts(q) {
    q = q || {};
    let list = products();
    if (q.category) list = list.filter((p) => p.category === q.category);
    if (q.featured) list = list.filter((p) => p.featured);
    if (q.ids) list = list.filter((p) => q.ids.includes(p.slug));
    if (q.q) {
      const t = q.q.trim().toLowerCase();
      list = list.filter((p) => (p.name + " " + p.subtitle + " " + p.origin + " " + p.tags.join(" ")).toLowerCase().includes(t));
    }
    if (q.sort === "cheap") list.sort((a, b) => a.price - b.price);
    else if (q.sort === "expensive") list.sort((a, b) => b.price - a.price);
    else if (q.sort === "popular") list.sort((a, b) => b.sold - a.sold);
    else if (q.sort === "newest") list.sort((a, b) => b.reviewCount - a.reviewCount);
    else if (q.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.sold - a.sold);
    const total = list.length;
    if (q.limit) list = list.slice(0, Number(q.limit));
    return { count: total, products: list };
  }

  /* ---------- live fetch with fallback ---------- */
  async function call(path, opts) {
    if (!ROOT) return null;
    const res = await fetch(ROOT + path, {
      headers: { "Content-Type": "application/json" },
      ...opts,
      body: opts && opts.body ? JSON.stringify(opts.body) : undefined
    });
    if (!res.ok) throw new Error("API " + res.status);
    return res.json();
  }
  async function withFallback(fn, path, opts) {
    if (!ROOT) return fn();
    try { const out = await call(path, opts); return out; }
    catch (e) { return fn(); }
  }

  /* ---------- public API ---------- */
  const api = {
    isLive: () => Boolean(ROOT),

    getSite: () => withFallback(() => {
      const cats = SEED.categories;
      return {
        site: SEED.site,
        heroSlides: SEED.heroSlides,
        categories: { primary: cats.filter((c) => c.group === "primary"), popular: cats.filter((c) => c.group === "popular") },
        banners: SEED.banners,
        branches: SEED.branches,
        reviews: SEED.reviews,
        featured: products().filter((p) => p.featured).slice(0, 6)
      };
    }, "/site"),

    getProducts: (q) => withFallback(() => filterProducts(q), "/products?" + new URLSearchParams(q || {}).toString()),

    getProduct: (slug) => withFallback(() => {
      const p = products().find((x) => x.slug === slug);
      if (!p) throw new Error("not found");
      return { product: p, related: products().filter((x) => x.category === p.category && x.slug !== slug).slice(0, 4) };
    }, "/products/" + encodeURIComponent(slug)),

    getCategories: () => withFallback(() => ({ categories: SEED.categories }), "/categories"),
    getBranches: () => withFallback(() => ({ branches: SEED.branches }), "/branches"),

    createOrder: (payload) => withFallback(() => {
      const orders = read(K.orders, []);
      const items = payload.items.map((it) => {
        const p = products().find((x) => x.slug === it.slug);
        return { slug: it.slug, name: p ? p.name : it.name, price: p ? p.price : it.price, qty: it.qty, image: p ? p.image : it.image };
      });
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const shipping = subtotal >= 2000000 ? 0 : 89000;
      const order = {
        id: uid(), code: "SF-" + String(Math.floor(100000 + Math.random() * 899999)),
        createdAt: new Date().toISOString(), status: "pending", items,
        subtotal, shipping, total: subtotal + shipping,
        customer: payload.customer, payment: payload.payment || "online", note: payload.note || ""
      };
      orders.unshift(order); write(K.orders, orders);
      const s = stockMap();
      items.forEach((i) => { const p = products().find((x) => x.slug === i.slug); if (p) s[i.slug] = Math.max(0, p.stock - i.qty); });
      write(K.products, s);
      return { order };
    }, "/orders", { method: "POST", body: payload }),

    getOrder: (code) => withFallback(() => {
      const o = read(K.orders, []).find((x) => x.code === code.trim());
      if (!o) throw new Error("not found");
      return { order: o };
    }, "/orders/" + encodeURIComponent(code)),

    createMessage: (payload) => withFallback(() => {
      const msgs = read(K.messages, []);
      const msg = { id: uid(), createdAt: new Date().toISOString(), status: "new", ...payload };
      msgs.unshift(msg); write(K.messages, msgs);
      return { message: msg };
    }, "/messages", { method: "POST", body: payload }),

    subscribe: (email) => withFallback(() => {
      const subs = read(K.subs, []);
      if (!subs.some((s) => s.email.toLowerCase() === email.toLowerCase())) subs.unshift({ id: uid(), email, createdAt: new Date().toISOString() });
      write(K.subs, subs);
      return { subscribed: true, email };
    }, "/newsletter", { method: "POST", body: { email } }),

    login: (email, password) => withFallback(() => {
      const u = USERS.find((x) => x.email.toLowerCase() === String(email).toLowerCase() && x.password === password);
      if (!u) throw new Error("ایمیل یا رمز عبور درست نیست");
      return { token: token(u), user: { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone, city: u.city, address: u.address } };
    }, "/auth/login", { method: "POST", body: { email, password } }),

    me: (t) => withFallback(() => {
      const u = fromToken(t);
      if (!u) throw new Error("session");
      return { user: u, orders: read(K.orders, []).filter((o) => o.customer && String(o.customer.email).toLowerCase() === u.email) };
    }, "/auth/me", { method: "GET" }),

    adminLogin: (email, password) => withFallback(() => {
      const u = USERS.find((x) => x.role === "admin" && x.email.toLowerCase() === String(email).toLowerCase() && x.password === password);
      if (!u) throw new Error("دسترسی مدیریت تأیید نشد");
      return { token: token(u), user: { name: u.name, email: u.email, role: u.role } };
    }, "/admin/login", { method: "POST", body: { email, password } }),

    adminData: (t) => withFallback(() => {
      const u = fromToken(t);
      if (!u || u.role !== "admin") throw new Error("unauthorized");
      const orders = read(K.orders, []);
      const messages = read(K.messages, []);
      const subs = read(K.subs, []);
      const revenue = orders.filter((o) => o.status !== "canceled").reduce((s, o) => s + o.total, 0);
      const counts = {};
      orders.forEach((o) => o.items.forEach((i) => { counts[i.name] = (counts[i.name] || 0) + i.qty; }));
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, qty]) => ({ name, qty }));
      return { orders, messages, subscribers: subs, products: products(), stats: { orders: orders.length, revenue, messages: messages.filter((m) => m.status === "new").length, subscribers: subs.length, top } };
    }, "/admin/overview"),

    adminSetOrderStatus: (t, id, status) => withFallback(() => {
      const orders = read(K.orders, []);
      const o = orders.find((x) => x.id === id);
      if (o) { o.status = status; write(K.orders, orders); }
      return { order: o };
    }, "/admin/orders/" + encodeURIComponent(id), { method: "PATCH", body: { status } }),

    adminMarkMessage: (t, id) => withFallback(() => {
      const msgs = read(K.messages, []);
      const m = msgs.find((x) => x.id === id);
      if (m) { m.status = "read"; write(K.messages, msgs); }
      return { message: m };
    }, "/admin/messages/" + encodeURIComponent(id), { method: "PATCH", body: { status: "read" } }),

    session: () => read(K.session, null),
    setSession: (s) => write(K.session, s),
    clearSession: () => localStorage.removeItem(K.session)
  };

  window.SAFAR_API = api;
})();
