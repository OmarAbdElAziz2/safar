/* SAFAR data layer — the only place that talks to data.
   Live API when window.API_BASE is set, otherwise a browser-persisted content store
   seeded from window.SAFAR_SEED, so the demo is fully editable and never goes down. */
(function () {
  const MOUNT = window.API_MOUNT || "safar";
  const BASE = (window.API_BASE || "").replace(/\/+$/, "");
  const ROOT = BASE ? BASE + "/api/" + MOUNT : "";
  const SEED = window.SAFAR_SEED;
  const K = { orders: "safar.orders.v1", messages: "safar.messages.v1", subs: "safar.subs.v1", session: "safar.session.v1", content: "safar.content.v2" };

  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const slugify = (s) => String(s || "").trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "item-" + uid().slice(-4);

  const USERS = [
    { id: "u-demo", name: "نگار محمدی", email: "demo@safar.shop", password: "safar1234", phone: "0912 345 6789", city: "تهران", address: "خیابان ولیعصر، کوچه بهار، پلاک ۱۴", role: "customer" },
    { id: "u-admin", name: "مدیر فروشگاه", email: "admin@safar.shop", password: "admin1234", phone: "021 9100 6784", role: "admin" }
  ];
  const token = (u) => btoa(unescape(encodeURIComponent(JSON.stringify({ id: u.id, email: u.email, role: u.role, name: u.name, exp: Date.now() + 864e5 }))));
  const fromToken = (t) => { try { const o = JSON.parse(decodeURIComponent(escape(atob(t)))); return o.exp > Date.now() ? o : null; } catch (e) { return null; } };

  /* ---------- editable content store ---------- */
  function content() {
    const c = read(K.content, null);
    if (c && c.products && c.settings) return c;
    const fresh = {
      products: clone(SEED.products), categories: clone(SEED.categories), branches: clone(SEED.branches),
      reviews: clone(SEED.reviews), banners: clone(SEED.banners), heroSlides: clone(SEED.heroSlides),
      settings: clone(SEED.site)
    };
    write(K.content, fresh);
    return fresh;
  }
  const saveContent = (c) => write(K.content, c);

  const filterProducts = (q) => {
    q = q || {};
    let list = content().products.slice();
    if (q.category) list = list.filter((p) => p.category === q.category);
    if (q.featured) list = list.filter((p) => p.featured);
    if (q.ids) list = list.filter((p) => q.ids.includes(p.slug));
    if (q.q) {
      const t = String(q.q).trim().toLowerCase();
      list = list.filter((p) => [p.name, p.subtitle, p.origin, (p.tags || []).join(" ")].join(" ").toLowerCase().includes(t));
    }
    const sort = q.sort;
    if (sort === "cheap") list.sort((a, b) => a.price - b.price);
    else if (sort === "expensive") list.sort((a, b) => b.price - a.price);
    else if (sort === "popular") list.sort((a, b) => b.sold - a.sold);
    else if (sort === "newest") list.sort((a, b) => b.reviewCount - a.reviewCount);
    else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.sold - a.sold);
    const count = list.length;
    if (q.limit) list = list.slice(0, Number(q.limit));
    return { count, products: list };
  };

  /* ---------- transport ---------- */
  async function call(path, opts) {
    if (!ROOT) return null;
    const o = opts || {};
    const res = await fetch(ROOT + path, {
      method: o.method || "GET",
      headers: { "Content-Type": "application/json", ...(o.headers || {}) },
      body: o.body ? JSON.stringify(o.body) : undefined
    });
    if (!res.ok) throw new Error("API " + res.status);
    return res.json();
  }
  async function withFallback(fn, path, opts) {
    if (!ROOT) return fn();
    try { return await call(path, opts); } catch (e) { return fn(); }
  }

  /* ---------- validation ---------- */
  const v = {
    product: (d) => {
      const e = [];
      if (!d.name || d.name.trim().length < 3) e.push("نام محصول را کامل بنویسید");
      if (!d.category) e.push("دسته‌بندی را انتخاب کنید");
      if (!(Number(d.price) > 0)) e.push("قیمت باید عددی بزرگ‌تر از صفر باشد");
      if (d.oldPrice && Number(d.oldPrice) < Number(d.price)) e.push("قیمت قبل از تخفیف نباید از قیمت فعلی کمتر باشد");
      if (d.rating !== undefined && d.rating !== "" && (Number(d.rating) < 0 || Number(d.rating) > 5)) e.push("امتیاز باید بین ۰ تا ۵ باشد");
      if (d.stock !== undefined && d.stock !== "" && Number(d.stock) < 0) e.push("موجودی نمی‌تواند منفی باشد");
      if (!d.image) e.push("یک تصویر برای محصول انتخاب کنید");
      return e;
    },
    category: (d) => {
      const e = [];
      if (!d.name || d.name.trim().length < 2) e.push("نام دسته را بنویسید");
      if (!d.image) e.push("یک تصویر برای دسته انتخاب کنید");
      return e;
    },
    branch: (d) => {
      const e = [];
      if (!d.city || !d.city.trim()) e.push("شهر را بنویسید");
      if (!d.name || d.name.trim().length < 3) e.push("نام شعبه را بنویسید");
      if (!d.address || d.address.trim().length < 10) e.push("نشانی شعبه را کامل بنویسید");
      if (!d.phone || d.phone.trim().length < 8) e.push("شماره تماس شعبه را بنویسید");
      return e;
    },
    review: (d) => {
      const e = [];
      if (!d.name || d.name.trim().length < 3) e.push("نام نظر‌دهنده را بنویسید");
      if (!d.text || d.text.trim().length < 10) e.push("متن نظر را کامل بنویسید");
      if (!(Number(d.rating) >= 1 && Number(d.rating) <= 5)) e.push("امتیاز را بین ۱ تا ۵ انتخاب کنید");
      return e;
    },
    settings: (d) => {
      const e = [];
      if (!d.brand || d.brand.trim().length < 2) e.push("نام فروشگاه را بنویسید");
      if (!d.phone || d.phone.trim().length < 7) e.push("شماره تماس را بنویسید");
      if (!d.address || d.address.trim().length < 10) e.push("نشانی را کامل بنویسید");
      if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) e.push("ایمیل معتبر نیست");
      return e;
    }
  };

  const api = {
    isLive: () => Boolean(ROOT),
    validate: v,
    getImages: () => (window.SAFAR_IMAGES || []).slice(),

    getSite: () => withFallback(() => {
      const c = content();
      return {
        site: c.settings,
        heroSlides: c.heroSlides,
        categories: { primary: c.categories.filter((x) => x.group === "primary"), popular: c.categories.filter((x) => x.group === "popular") },
        banners: c.banners,
        branches: c.branches,
        reviews: c.reviews,
        featured: c.products.filter((p) => p.featured).slice(0, 6)
      };
    }, "/site"),

    getProducts: (q) => withFallback(() => filterProducts(q), "/products?" + new URLSearchParams(q || {}).toString()),

    getProduct: (slug) => withFallback(() => {
      const c = content();
      const p = c.products.find((x) => x.slug === slug);
      if (!p) throw new Error("not found");
      return { product: p, related: c.products.filter((x) => x.category === p.category && x.slug !== slug).slice(0, 4) };
    }, "/products/" + encodeURIComponent(slug)),

    getCategories: () => withFallback(() => ({ categories: content().categories }), "/categories"),
    getBranches: () => withFallback(() => ({ branches: content().branches }), "/branches"),

    createOrder: (payload) => withFallback(() => {
      const c = content();
      const orders = read(K.orders, []);
      const items = payload.items.map((it) => {
        const p = c.products.find((x) => x.slug === it.slug);
        return { slug: it.slug, name: p ? p.name : it.name, price: p ? p.price : it.price, qty: it.qty, image: p ? p.image : it.image };
      });
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const shipping = subtotal >= 2000000 ? 0 : 89000;
      const order = {
        id: uid(), code: "SF-" + String(Math.floor(100000 + Math.random() * 899999)),
        createdAt: new Date().toISOString(), status: "pending", items, subtotal, shipping, total: subtotal + shipping,
        customer: payload.customer, payment: payload.payment || "online", note: payload.note || ""
      };
      orders.unshift(order);
      write(K.orders, orders);
      items.forEach((i) => {
        const p = c.products.find((x) => x.slug === i.slug);
        if (p) { p.stock = Math.max(0, p.stock - i.qty); p.sold = (p.sold || 0) + i.qty; }
      });
      saveContent(c);
      return { order };
    }, "/orders", { method: "POST", body: payload }),

    getOrder: (code) => withFallback(() => {
      const o = read(K.orders, []).find((x) => x.code === String(code).trim());
      if (!o) throw new Error("not found");
      return { order: o };
    }, "/orders/" + encodeURIComponent(code)),

    createMessage: (payload) => withFallback(() => {
      const msgs = read(K.messages, []);
      const msg = { id: uid(), createdAt: new Date().toISOString(), status: "new", ...payload };
      msgs.unshift(msg);
      write(K.messages, msgs);
      return { message: msg };
    }, "/messages", { method: "POST", body: payload }),

    subscribe: (email) => withFallback(() => {
      const subs = read(K.subs, []);
      if (!subs.some((s) => s.email.toLowerCase() === String(email).toLowerCase())) subs.unshift({ id: uid(), email, createdAt: new Date().toISOString() });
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
    }, "/auth/me", { headers: { Authorization: "Bearer " + t } }),

    adminLogin: (email, password) => withFallback(() => {
      const u = USERS.find((x) => x.role === "admin" && x.email.toLowerCase() === String(email).toLowerCase() && x.password === password);
      if (!u) throw new Error("دسترسی مدیریت تأیید نشد");
      return { token: token(u), user: { name: u.name, email: u.email, role: u.role } };
    }, "/admin/login", { method: "POST", body: { email, password } }),

    adminData: (t) => withFallback(() => {
      const u = fromToken(t);
      if (!u || u.role !== "admin") throw new Error("unauthorized");
      const c = content();
      const orders = read(K.orders, []), messages = read(K.messages, []), subs = read(K.subs, []);
      const revenue = orders.filter((o) => o.status !== "canceled").reduce((s, o) => s + o.total, 0);
      const counts = {};
      orders.forEach((o) => o.items.forEach((i) => { counts[i.name] = (counts[i.name] || 0) + i.qty; }));
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, qty]) => ({ name, qty }));
      return {
        orders, messages, subscribers: subs,
        products: c.products, categories: c.categories, branches: c.branches, reviews: c.reviews, settings: c.settings,
        stats: { orders: orders.length, revenue, messages: messages.filter((m) => m.status === "new").length, subscribers: subs.length, products: c.products.length, top }
      };
    }, "/admin/overview", { headers: { Authorization: "Bearer " + t } }),

    adminSetOrderStatus: (t, id, status) => withFallback(() => {
      const orders = read(K.orders, []);
      const o = orders.find((x) => x.id === id);
      if (o) { o.status = status; write(K.orders, orders); }
      return { order: o };
    }, "/admin/orders/" + encodeURIComponent(id), { method: "PATCH", headers: { Authorization: "Bearer " + t }, body: { status } }),

    adminMarkMessage: (t, id) => withFallback(() => {
      const msgs = read(K.messages, []);
      const m = msgs.find((x) => x.id === id);
      if (m) { m.status = "read"; write(K.messages, msgs); }
      return { message: m };
    }, "/admin/messages/" + encodeURIComponent(id), { method: "PATCH", headers: { Authorization: "Bearer " + t }, body: { status: "read" } })
  };


  /* ---------- content CRUD (products, categories, branches, reviews, settings) ---------- */
  const fail = (errs) => { if (errs.length) throw new Error(errs.join("، ")); };
  const H = (t) => ({ Authorization: "Bearer " + t });

  api.adminSaveProduct = (t, d) => withFallback(() => {
    fail(v.product(d));
    const c = content();
    const rec = {
      slug: d.slug || slugify(d.name), name: d.name.trim(), subtitle: (d.subtitle || "").trim(),
      description: (d.description || "").trim(), category: d.category, price: Number(d.price),
      oldPrice: d.oldPrice ? Number(d.oldPrice) : null, rating: Number(d.rating || 0),
      reviewCount: Number(d.reviewCount || 0), image: d.image, origin: (d.origin || "").trim(),
      weight: (d.weight || "").trim(), stock: Number(d.stock || 0), sold: Number(d.sold || 0),
      featured: Boolean(d.featured), tags: String(d.tags || "").split(",").map((x) => x.trim()).filter(Boolean)
    };
    const i = c.products.findIndex((x) => x.slug === d.slug);
    if (i >= 0) c.products[i] = { ...c.products[i], ...rec }; else c.products.unshift(rec);
    saveContent(c);
    return { product: rec };
  }, "/admin/products", { method: d.slug ? "PATCH" : "POST", headers: H(t), body: d });

  api.adminDeleteProduct = (t, slug) => withFallback(() => {
    const c = content();
    c.products = c.products.filter((x) => x.slug !== slug);
    saveContent(c);
    return { deleted: true };
  }, "/admin/products/" + encodeURIComponent(slug), { method: "DELETE", headers: H(t) });

  api.adminSaveCategory = (t, d) => withFallback(() => {
    fail(v.category(d));
    const c = content();
    const rec = { slug: d.slug || slugify(d.name), name: d.name.trim(), group: d.group || "primary", order: Number(d.order || 0), image: d.image };
    const i = c.categories.findIndex((x) => x.slug === d.slug && x.group === d.group);
    if (i >= 0) c.categories[i] = { ...c.categories[i], ...rec }; else c.categories.push(rec);
    saveContent(c);
    return { category: rec };
  }, "/admin/categories", { method: d.slug ? "PATCH" : "POST", headers: H(t), body: d });

  api.adminDeleteCategory = (t, slug, group) => withFallback(() => {
    const c = content();
    c.categories = c.categories.filter((x) => !(x.slug === slug && x.group === group));
    saveContent(c);
    return { deleted: true };
  }, "/admin/categories/" + encodeURIComponent(slug) + "?group=" + encodeURIComponent(group), { method: "DELETE", headers: H(t) });

  api.adminSaveBranch = (t, d) => withFallback(() => {
    fail(v.branch(d));
    const c = content();
    const rec = { id: d.id || "br-" + uid().slice(-5), city: d.city.trim(), name: d.name.trim(), address: d.address.trim(), phone: d.phone.trim(), hours: (d.hours || "").trim(), map: (d.map || "").trim() };
    const i = c.branches.findIndex((x) => x.id === d.id);
    if (i >= 0) c.branches[i] = rec; else c.branches.push(rec);
    saveContent(c);
    return { branch: rec };
  }, "/admin/branches", { method: d.id ? "PATCH" : "POST", headers: H(t), body: d });

  api.adminDeleteBranch = (t, id) => withFallback(() => {
    const c = content();
    c.branches = c.branches.filter((x) => x.id !== id);
    saveContent(c);
    return { deleted: true };
  }, "/admin/branches/" + encodeURIComponent(id), { method: "DELETE", headers: H(t) });

  api.adminSaveReview = (t, d) => withFallback(() => {
    fail(v.review(d));
    const c = content();
    const rec = { id: d.id || "r-" + uid().slice(-5), name: d.name.trim(), city: (d.city || "").trim(), rating: Number(d.rating), date: (d.date || "").trim(), text: d.text.trim() };
    const i = c.reviews.findIndex((x) => x.id === d.id);
    if (i >= 0) c.reviews[i] = rec; else c.reviews.unshift(rec);
    saveContent(c);
    return { review: rec };
  }, "/admin/reviews", { method: d.id ? "PATCH" : "POST", headers: H(t), body: d });

  api.adminDeleteReview = (t, id) => withFallback(() => {
    const c = content();
    c.reviews = c.reviews.filter((x) => x.id !== id);
    saveContent(c);
    return { deleted: true };
  }, "/admin/reviews/" + encodeURIComponent(id), { method: "DELETE", headers: H(t) });

  api.adminSaveSettings = (t, d) => withFallback(() => {
    fail(v.settings(d));
    const c = content();
    const phoneFa = String(d.phone || "").replace(/[0-9]/g, (x) => "۰۱۲۳۴۵۶۷۸۹"[Number(x)]);
    c.settings = { ...c.settings, ...d, phoneFa, nav: c.settings.nav, footer: c.settings.footer, socials: c.settings.socials, trust: c.settings.trust };
    saveContent(c);
    return { settings: c.settings };
  }, "/admin/settings", { method: "PATCH", headers: H(t), body: d });

  api.adminResetContent = (t) => withFallback(() => {
    localStorage.removeItem(K.content);
    return { reset: true };
  }, "/admin/reset", { method: "POST", headers: H(t) });

  api.session = () => read(K.session, null);
  api.setSession = (v) => write(K.session, v);
  api.clearSession = () => localStorage.removeItem(K.session);

  window.SAFAR_API = api;
})();
