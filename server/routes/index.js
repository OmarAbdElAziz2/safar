/* SAFAR API router. Mounted by the host at /api/safar.
   Self-contained: no side effects at require time, exports the router only. */
const express = require("express");
const { sign, auth, adminOnly } = require("../middleware/auth");
const Product = require("../models/Product");
const Category = require("../models/Category");
const Banner = require("../models/Banner");
const HeroSlide = require("../models/HeroSlide");
const Branch = require("../models/Branch");
const Review = require("../models/Review");
const Order = require("../models/Order");
const Message = require("../models/Message");
const Subscriber = require("../models/Subscriber");
const User = require("../models/User");
const Setting = require("../models/Setting");
const seedData = require("../data");

const router = express.Router();
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const SHIPPING_FLAT = 89000;
const FREE_SHIPPING_FROM = 2000000;

router.get("/health", (req, res) => res.json({ ok: true, service: "safar", time: new Date().toISOString() }));

/* ---------- catalogue ---------- */
async function settings() {
  const row = await Setting.findOne({ key: "site" }).lean();
  return row ? row.data : seedData.site;
}

router.get("/site", wrap(async (req, res) => {
  const [site, categories, banners, heroSlides, branches, reviews, featured] = await Promise.all([
    settings(),
    Category.find().sort({ order: 1 }).lean(),
    Banner.find().lean(),
    HeroSlide.find().sort({ order: 1 }).lean(),
    Branch.find().lean(),
    Review.find().lean(),
    Product.find({ featured: true }).sort({ sold: -1 }).limit(6).lean()
  ]);
  res.json({
    site,
    heroSlides: heroSlides.map(({ _id, __v, createdAt, updatedAt, ...s }) => s),
    categories: {
      primary: categories.filter((c) => c.group === "primary").map(({ _id, __v, ...c }) => c),
      popular: categories.filter((c) => c.group === "popular").map(({ _id, __v, ...c }) => c)
    },
    banners: banners.map(({ _id, __v, createdAt, updatedAt, ...b }) => b),
    branches: branches.map(({ _id, __v, createdAt, updatedAt, ...b }) => b),
    reviews: reviews.map(({ _id, __v, createdAt, updatedAt, ...r }) => r),
    featured
  });
}));

router.get("/categories", wrap(async (req, res) => {
  const categories = await Category.find().sort({ order: 1 }).lean();
  res.json({ categories });
}));

router.get("/branches", wrap(async (req, res) => {
  res.json({ branches: await Branch.find().lean() });
}));

router.get("/products", wrap(async (req, res) => {
  const { category, q, featured, sort, limit, ids } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (featured === "true") filter.featured = true;
  if (ids) filter.slug = { $in: String(ids).split(",") };
  if (q) {
    const rx = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: rx }, { subtitle: rx }, { origin: rx }, { tags: rx }];
  }
  const sorts = { cheap: { price: 1 }, expensive: { price: -1 }, popular: { sold: -1 }, rating: { rating: -1 }, newest: { createdAt: -1 } };
  const cursor = Product.find(filter).sort(sorts[sort] || { featured: -1, sold: -1 });
  if (limit) cursor.limit(Math.min(Number(limit) || 24, 100));
  const [products, count] = await Promise.all([cursor.lean(), Product.countDocuments(filter)]);
  res.json({ count, products });
}));

router.get("/products/:slug", wrap(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).lean();
  if (!product) return res.status(404).json({ error: "not found" });
  const related = await Product.find({ category: product.category, slug: { $ne: product.slug } }).limit(4).lean();
  res.json({ product, related });
}));

/* ---------- orders ---------- */
router.post("/orders", wrap(async (req, res) => {
  const { items, customer, payment, note } = req.body || {};
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: "سلة الشراء فارغة" });
  if (!customer || !customer.name || !customer.phone || !customer.address) return res.status(400).json({ error: "بيانات المستلم غير مكتملة" });

  const slugs = items.map((i) => i.slug);
  const found = await Product.find({ slug: { $in: slugs } });
  const lines = [];
  for (const item of items) {
    const p = found.find((x) => x.slug === item.slug);
    if (!p) return res.status(400).json({ error: "لم نجد المنتج: " + item.slug });
    const qty = Math.max(1, Math.min(Number(item.qty) || 1, 20));
    lines.push({ slug: p.slug, name: p.name, price: p.price, qty, image: p.image });
  }
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FLAT;
  const order = await Order.create({
    code: "SF-" + Math.floor(100000 + Math.random() * 899999),
    customer: { name: customer.name, phone: customer.phone, email: customer.email || "", city: customer.city || "", address: customer.address, postal: customer.postal || "" },
    items: lines, subtotal, shipping, total: subtotal + shipping,
    payment: payment === "cod" ? "cod" : "online", note: note || "", status: "pending"
  });
  await Promise.all(lines.map((l) => Product.updateOne({ slug: l.slug }, { $inc: { stock: -l.qty, sold: l.qty } })));
  res.status(201).json({ order });
}));

router.get("/orders/:code", wrap(async (req, res) => {
  const order = await Order.findOne({ code: req.params.code.trim() }).lean();
  if (!order) return res.status(404).json({ error: "not found" });
  res.json({ order });
}));

/* ---------- messages + newsletter ---------- */
router.post("/messages", wrap(async (req, res) => {
  const { name, phone, email, subject, body } = req.body || {};
  if (!name || !phone || !body) return res.status(400).json({ error: "الاسم والهاتف ونص الرسالة مطلوبة" });
  const message = await Message.create({ name, phone, email: email || "", subject: subject || "عام", body });
  res.status(201).json({ message });
}));

router.post("/newsletter", wrap(async (req, res) => {
  const email = String((req.body || {}).email || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: "البريد الإلكتروني غير صحيح" });
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  res.status(201).json({ subscribed: true, email });
}));

/* ---------- auth ---------- */
router.post("/auth/login", wrap(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || "").toLowerCase() });
  if (!user || !(await user.checkPassword(String(password || "")))) return res.status(401).json({ error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
  res.json({ token: sign(user), user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, city: user.city, address: user.address } });
}));

router.get("/auth/me", auth(true), wrap(async (req, res) => {
  const user = await User.findById(req.user.id).lean();
  if (!user) return res.status(401).json({ error: "unauthorized" });
  const orders = await Order.find({ "customer.email": user.email }).sort({ createdAt: -1 }).limit(50).lean();
  res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, city: user.city, address: user.address }, orders });
}));

router.post("/auth/register", wrap(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || String(password).length < 6) return res.status(400).json({ error: "البيانات غير مكتملة" });
  if (await User.findOne({ email: String(email).toLowerCase() })) return res.status(409).json({ error: "هذا البريد مسجّل مسبقًا" });
  const user = await User.create({ name, email, passwordHash: await User.hash(password) });
  res.status(201).json({ token: sign(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}));

/* ---------- admin ---------- */
router.post("/admin/login", wrap(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || "").toLowerCase(), role: "admin" });
  if (!user || !(await user.checkPassword(String(password || "")))) return res.status(401).json({ error: "لم يتم التحقق من صلاحية الإدارة" });
  res.json({ token: sign(user), user: { name: user.name, email: user.email, role: user.role } });
}));

router.get("/admin/overview", auth(true), adminOnly, wrap(async (req, res) => {
  const [orders, messages, subscribers, products, categories, branches, reviews, site] = await Promise.all([
    Order.find().sort({ createdAt: -1 }).limit(200).lean(),
    Message.find().sort({ createdAt: -1 }).limit(200).lean(),
    Subscriber.find().sort({ createdAt: -1 }).limit(200).lean(),
    Product.find().sort({ sold: -1 }).lean(),
    Category.find().sort({ order: 1 }).lean(),
    Branch.find().lean(),
    Review.find().lean(),
    settings()
  ]);
  const revenue = orders.filter((o) => o.status !== "canceled").reduce((s, o) => s + o.total, 0);
  const counts = {};
  orders.forEach((o) => o.items.forEach((i) => { counts[i.name] = (counts[i.name] || 0) + i.qty; }));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, qty]) => ({ name, qty }));
  res.json({ orders, messages, subscribers, products, categories, branches, reviews, settings: site, stats: { orders: orders.length, revenue, messages: messages.filter((m) => m.status === "new").length, subscribers: subscribers.length, top } });
}));

router.patch("/admin/orders/:id", auth(true), adminOnly, wrap(async (req, res) => {
  const allowed = ["pending", "confirmed", "shipped", "delivered", "canceled"];
  const status = (req.body || {}).status;
  if (!allowed.includes(status)) return res.status(400).json({ error: "حالة غير صالحة" });
  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!order) return res.status(404).json({ error: "not found" });
  res.json({ order });
}));

router.patch("/admin/messages/:id", auth(true), adminOnly, wrap(async (req, res) => {
  const message = await Message.findByIdAndUpdate(req.params.id, { status: "read" }, { new: true });
  if (!message) return res.status(404).json({ error: "not found" });
  res.json({ message });
}));

router.get("/admin/products", auth(true), adminOnly, wrap(async (req, res) => {
  res.json({ products: await Product.find().sort({ sold: -1 }).lean() });
}));


/* ---------- admin content CRUD ---------- */
const bad = (res, msg) => res.status(400).json({ error: msg });

router.post("/admin/products", auth(true), adminOnly, wrap(async (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.category || !(Number(b.price) > 0)) return bad(res, "الاسم والقسم والسعر مطلوبة");
  const slug = b.slug || String(b.name).trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  const product = await Product.findOneAndUpdate({ slug }, { $set: { ...b, slug, price: Number(b.price) } }, { new: true, upsert: true });
  res.status(201).json({ product });
}));

router.patch("/admin/products/:slug", auth(true), adminOnly, wrap(async (req, res) => {
  const product = await Product.findOneAndUpdate({ slug: req.params.slug }, { $set: req.body || {} }, { new: true });
  if (!product) return res.status(404).json({ error: "not found" });
  res.json({ product });
}));

router.delete("/admin/products/:slug", auth(true), adminOnly, wrap(async (req, res) => {
  await Product.deleteOne({ slug: req.params.slug });
  res.json({ deleted: true });
}));

router.post("/admin/categories", auth(true), adminOnly, wrap(async (req, res) => {
  const b = req.body || {};
  if (!b.name) return bad(res, "اسم القسم مطلوب");
  const slug = b.slug || String(b.name).trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-");
  const category = await Category.findOneAndUpdate({ slug, group: b.group || "primary" }, { $set: { ...b, slug, group: b.group || "primary" } }, { new: true, upsert: true });
  res.status(201).json({ category });
}));

router.patch("/admin/categories/:slug", auth(true), adminOnly, wrap(async (req, res) => {
  const group = req.query.group || (req.body || {}).group || "primary";
  const category = await Category.findOneAndUpdate({ slug: req.params.slug, group }, { $set: req.body || {} }, { new: true });
  if (!category) return res.status(404).json({ error: "not found" });
  res.json({ category });
}));

router.delete("/admin/categories/:slug", auth(true), adminOnly, wrap(async (req, res) => {
  await Category.deleteOne({ slug: req.params.slug, group: req.query.group || "primary" });
  res.json({ deleted: true });
}));

router.post("/admin/branches", auth(true), adminOnly, wrap(async (req, res) => {
  const b = req.body || {};
  if (!b.city || !b.name || !b.address || !b.phone) return bad(res, "المدينة والاسم والعنوان والهاتف مطلوبة");
  const id = b.id || "br-" + Date.now().toString(36);
  const branch = await Branch.findOneAndUpdate({ id }, { $set: { ...b, id } }, { new: true, upsert: true });
  res.status(201).json({ branch });
}));

router.patch("/admin/branches/:id", auth(true), adminOnly, wrap(async (req, res) => {
  const branch = await Branch.findOneAndUpdate({ id: req.params.id }, { $set: req.body || {} }, { new: true });
  if (!branch) return res.status(404).json({ error: "not found" });
  res.json({ branch });
}));

router.delete("/admin/branches/:id", auth(true), adminOnly, wrap(async (req, res) => {
  await Branch.deleteOne({ id: req.params.id });
  res.json({ deleted: true });
}));

router.post("/admin/reviews", auth(true), adminOnly, wrap(async (req, res) => {
  const b = req.body || {};
  if (!b.name || !b.text) return bad(res, "الاسم ونص الرأي مطلوبان");
  const id = b.id || "r-" + Date.now().toString(36);
  const review = await Review.findOneAndUpdate({ id }, { $set: { ...b, id, rating: Number(b.rating || 5) } }, { new: true, upsert: true });
  res.status(201).json({ review });
}));

router.patch("/admin/reviews/:id", auth(true), adminOnly, wrap(async (req, res) => {
  const review = await Review.findOneAndUpdate({ id: req.params.id }, { $set: req.body || {} }, { new: true });
  if (!review) return res.status(404).json({ error: "not found" });
  res.json({ review });
}));

router.delete("/admin/reviews/:id", auth(true), adminOnly, wrap(async (req, res) => {
  await Review.deleteOne({ id: req.params.id });
  res.json({ deleted: true });
}));

router.patch("/admin/settings", auth(true), adminOnly, wrap(async (req, res) => {
  const current = await settings();
  const next = { ...current, ...(req.body || {}) };
  await Setting.findOneAndUpdate({ key: "site" }, { $set: { data: next } }, { upsert: true });
  res.json({ settings: next });
}));

router.post("/admin/reset", auth(true), adminOnly, wrap(async (req, res) => {
  await Setting.deleteOne({ key: "site" });
  res.json({ reset: true });
}));

router.use((err, req, res, next) => {
  console.error("[safar api]", err.message);
  res.status(500).json({ error: "server error" });
});

module.exports = router;
