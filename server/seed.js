/* Seeds MongoDB from the same module the frontend demo uses.
   Usage: npm run seed        (upserts)
          npm run seed:reset  (drops the collections first) */
require("dotenv").config();
const { connect, mongoose } = require("./db");
const seed = require("./data");
const Product = require("./models/Product");
const Category = require("./models/Category");
const Banner = require("./models/Banner");
const HeroSlide = require("./models/HeroSlide");
const Branch = require("./models/Branch");
const Review = require("./models/Review");
const Order = require("./models/Order");
const Message = require("./models/Message");
const Subscriber = require("./models/Subscriber");
const User = require("./models/User");
const Setting = require("./models/Setting");

const DEMO = { name: "نگار محمدی", email: "demo@safar.shop", password: "safar1234", role: "customer", phone: "0912 345 6789", city: "تهران", address: "خیابان ولیعصر، کوچه بهار، پلاک ۱۴" };
const ADMIN = { name: "مدیر فروشگاه", email: "admin@safar.shop", password: "admin1234", role: "admin", phone: "021 9100 6784", city: "تهران" };

async function main() {
  const reset = process.argv.includes("--reset");
  await connect();
  console.log("[seed] connected to", mongoose.connection.name);

  if (reset) {
    await Promise.all([Product, Category, Banner, HeroSlide, Branch, Review, Order, Message, Subscriber, User].map((M) => M.deleteMany({})));
    console.log("[seed] collections cleared");
  }

  await Category.bulkWrite(seed.categories.map((c) => ({
    updateOne: { filter: { slug: c.slug, group: c.group }, update: { $set: c }, upsert: true }
  })));
  await HeroSlide.bulkWrite(seed.heroSlides.map((h, i) => ({
    updateOne: { filter: { id: h.id }, update: { $set: { ...h, order: i } }, upsert: true }
  })));
  await Banner.bulkWrite(seed.banners.map((b) => ({
    updateOne: { filter: { key: b.key }, update: { $set: b }, upsert: true }
  })));
  await Branch.bulkWrite(seed.branches.map((b) => ({
    updateOne: { filter: { id: b.id }, update: { $set: b }, upsert: true }
  })));
  await Review.bulkWrite(seed.reviews.map((r) => ({
    updateOne: { filter: { id: r.id }, update: { $set: r }, upsert: true }
  })));
  await Product.bulkWrite(seed.products.map((p) => ({
    updateOne: { filter: { slug: p.slug }, update: { $set: p }, upsert: true }
  })));

  await Setting.findOneAndUpdate({ key: "site" }, { $set: { data: seed.site } }, { upsert: true });

  for (const u of [DEMO, ADMIN]) {
    const existing = await User.findOne({ email: u.email });
    const passwordHash = await User.hash(u.password);
    if (existing) await User.updateOne({ email: u.email }, { $set: { name: u.name, role: u.role, passwordHash } });
    else await User.create({ ...u, passwordHash });
  }

  if (await Order.countDocuments() === 0) {
    const p = await Product.find().limit(4).lean();
    const pick = (i, qty) => ({ slug: p[i].slug, name: p[i].name, price: p[i].price, qty, image: p[i].image });
    const items1 = [pick(0, 2), pick(3, 1)];
    const items2 = [pick(2, 1)];
    const items3 = [pick(1, 1), pick(0, 1)];
    const mk = (items, customer, status, daysAgo, payment) => {
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const shipping = subtotal >= 2000000 ? 0 : 89000;
      const d = new Date(Date.now() - daysAgo * 864e5);
      return { code: "SF-" + Math.floor(100000 + Math.random() * 899999), customer, items, subtotal, shipping, total: subtotal + shipping, status, payment, createdAt: d, updatedAt: d };
    };
    await Order.create([
      mk(items1, { name: "نگار محمدی", phone: "09121234567", email: DEMO.email, city: "تهران", address: "خیابان ولیعصر، کوچه بهار، پلاک ۱۴" }, "delivered", 6, "online"),
      mk(items2, { name: "سعید رحیمی", phone: "09351112233", email: "saeed@example.com", city: "شیراز", address: "خیابان زند، کوچه مشیر، پلاک ۸" }, "shipped", 2, "online"),
      mk(items3, { name: "مریم کاظمی", phone: "09131234567", email: "maryam@example.com", city: "اصفهان", address: "میدان نقش جهان، خیابان حافظ، پلاک ۲۲" }, "pending", 0, "cod")
    ]);
    console.log("[seed] sample orders created");
  }

  if (await Message.countDocuments() === 0) {
    await Message.create([
      { name: "امیر توکلی", phone: "09151112233", email: "amir@example.com", subject: "سفارش عمده و سازمانی", body: "سلام، برای ۸۰ بسته هدیه سازمانی قیمت و زمان ارسال می‌خواستم.", status: "new" },
      { name: "زهرا نیک‌پور", phone: "09361114455", email: "zahra@example.com", subject: "سوال درباره محصولات", body: "زعفران سرگل قائنات بسته ۵ گرمی هم دارید؟", status: "new" }
    ]);
    console.log("[seed] sample messages created");
  }

  if (await Subscriber.countDocuments() === 0) {
    await Subscriber.create([{ email: "newsletter.fan@example.com" }, { email: "gift.buyer@example.com" }]);
  }

  const counts = {
    categories: await Category.countDocuments(),
    products: await Product.countDocuments(),
    banners: await Banner.countDocuments(),
    heroSlides: await HeroSlide.countDocuments(),
    branches: await Branch.countDocuments(),
    reviews: await Review.countDocuments(),
    orders: await Order.countDocuments(),
    messages: await Message.countDocuments(),
    subscribers: await Subscriber.countDocuments(),
    users: await User.countDocuments(),
    settings: await Setting.countDocuments()
  };
  console.log("[seed] done", counts);
  console.log("[seed] customer:", DEMO.email, "/", DEMO.password);
  console.log("[seed] admin:   ", ADMIN.email, "/", ADMIN.password);
  await mongoose.disconnect();
}

main().catch((e) => { console.error("[seed] failed:", e); process.exit(1); });
