# SAFAR — Iranian souvenirs & gifts (Arabic storefront)

A complete storefront for an Iranian souvenir and gift shop, written in Arabic: RTL Arabic UI
(IBM Plex Sans Arabic), dark-teal and cream palette with a Persian ornament motif, real photography,
Arabic-Indic numerals via `ar-EG`, and a real backend.

- **Live demo:** https://omarabdelaziz2.github.io/safar/
- **Customer demo login:** `demo@safar.shop` / `safar1234`
- **Admin login:** `admin@safar.shop` / `admin1234`

## What is in the box

| Layer | Where | Notes |
| --- | --- | --- |
| Frontend | repo root (`index.html`, `css/`, `js/`, `img/`) | Static HTML + CSS + vanilla JS, RTL, no build step. Ten pages: home, shop, product, cart, checkout, order tracking, contact, about, customer login, admin. |
| Data layer | `js/api.js` | The only place that talks to data. Calls `${window.API_BASE}/api/safar/...` when `API_BASE` is set, otherwise uses the seeded module (`js/seed.js`) and `localStorage`. Any failed request also falls back, so the demo never goes down. |
| Backend | `server/` | Node.js + Express + Mongoose. Real models, real REST API, JWT auth, bcrypt passwords. |
| Seed | `server/seed.js` | Seeds categories, products, hero slides, promo banners, branches, reviews, users, sample orders, sample messages and newsletter subscribers from the same module the frontend uses. |
| Admin | `admin.html` | Behind a login. A full dashboard: orders with status changes, and create / edit / delete over products, categories, branches, reviews, plus site settings (name, phone, address, hours, shipping note). Field validation, a confirmation before every delete, and every change persists and is re-read by the site. |

### The live demo runs on seeded data

The deployed site is static on GitHub Pages. There is **no server behind it**: products, prices,
ratings, branches and banners come from `js/seed.js` through the data layer, and orders,
messages and newsletter signups are stored in the visitor's browser (`localStorage`), so the whole
flow — add to cart, checkout, order tracking, admin view — really works for anyone who opens the link.
The Express + MongoDB app in `server/` exposes exactly the same routes and shapes, so pointing
`window.API_BASE` at a live API switches the whole site to the database without touching any page code.

## Run it locally

```bash
npm install

# 1) frontend only (seeded demo, no database)
npx serve .            # or: python3 -m http.server 8080 --directory .

# 2) full stack with a local MongoDB
cp .env.example .env        # set MONGODB_URI + DB_NAME
npm run seed:reset          # seed the database
npm start                   # http://localhost:4000 (site + API)

# 3) full stack with no MongoDB installed (in-memory MongoDB)
npm run local
```

To make the static frontend use the live API, set one constant in `js/config.js`:

```js
window.API_BASE = "https://your-api-host";   // empty string = seeded demo
```

## API

All routes are on a single self-contained router (`server/routes/index.js`), exported without side
effects. The standalone app mounts it at `/api/safar`; a shared service can mount the same router at
`/api/safar` itself. `server/index.js` only calls `listen()` when executed directly.

```
GET    /api/safar/health
GET    /api/safar/site                 site chrome + categories + banners + branches + featured
GET    /api/safar/categories
GET    /api/safar/branches
GET    /api/safar/products             ?category=&q=&featured=&sort=&limit=&ids=
GET    /api/safar/products/:slug
POST   /api/safar/orders               { items:[{slug,qty}], customer, payment, note }
GET    /api/safar/orders/:code
POST   /api/safar/messages             { name, phone, email, subject, body }
POST   /api/safar/newsletter           { email }
POST   /api/safar/auth/login           { email, password } -> { token, user }
POST   /api/safar/auth/register
GET    /api/safar/auth/me              Bearer token -> { user, orders }
POST   /api/safar/admin/login          { email, password } -> { token }
GET    /api/safar/admin/overview       Bearer admin -> orders, messages, subscribers, products,
                                       categories, branches, reviews, settings, stats
PATCH  /api/safar/admin/orders/:id     { status }
PATCH  /api/safar/admin/messages/:id   marks read
GET    /api/safar/admin/products

# admin content CRUD (all Bearer admin)
POST   /api/safar/admin/products            PATCH /admin/products/:slug      DELETE /admin/products/:slug
POST   /api/safar/admin/categories          PATCH /admin/categories/:slug    DELETE /admin/categories/:slug?group=
POST   /api/safar/admin/branches            PATCH /admin/branches/:id        DELETE /admin/branches/:id
POST   /api/safar/admin/reviews             PATCH /admin/reviews/:id         DELETE /admin/reviews/:id
PATCH  /api/safar/admin/settings            POST  /admin/reset               (restore seeded content)
```

Site settings are stored in MongoDB in a single `Setting` document (key `site`) and are what `GET /site`
returns, so an admin change to the shop name, phone, address or hours reaches every page.

Prices are stored in Toman as integers and rendered with Persian digits and thousand separators.
Order totals are computed server-side from database prices; the client never sends money values.

## Seeded content

18 products across 8 categories (saffron, pistachios and nuts, sweets, handicrafts, carpet and kilim,
tea and coffee, honey, gift baskets) with Toman prices, discounts, ratings, review counts, origins and
stock; 3 hero slides; 4 promo banners; 16 category tiles (8 primary + 8 best-selling); 4 branches
(Tehran, Isfahan, Shiraz, Mashhad) with addresses, phones and opening hours; 4 customer reviews;
2 users; 3 sample orders; 2 sample contact messages; 2 newsletter subscribers.

## Notes

- Photography: Unsplash (free license), downloaded into `img/` so the repo is self-contained.
- No placeholder shapes or icon stand-ins: every image slot holds a real photograph.
- The brand, wordmark and ornament are original; nothing is copied from the reference site.
- The footer of every page, including the admin dashboard, credits the work:
  «تصميم وتطوير عمر عبدالعزيز», linked to https://github.com/OmarAbdElAziz2 .
- The site speaks Arabic about Iranian goods: every user-facing string, product name, category, branch,
  empty state and validation message is in Modern Standard Arabic. Numerals, dates and prices follow
  ar-EG conventions (Arabic-Indic digits, the Arabic thousands separator, Toman after the amount);
  phone numbers stay in Latin digits inside a `dir="ltr"` span so they never reorder in an RTL line.
  No letter-spacing is applied to Arabic text; only the Latin wordmark and taglines are tracked.
