/* SAFAR — shared chrome, formatting and cart. Every page loads this after api.js. */
(function () {
  const API = window.SAFAR_API;
  const K_CART = "safar.cart.v1";

  const I = {
    search: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    cart: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.5a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>',
    heart: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20z"/></svg>',
    arrowLeft: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6l-6 6 6 6"/></svg>',
    arrowRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6l6 6-6 6"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12.5 5 5L20 6.5"/></svg>',
    truck: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7h11v9H2zM13 10h4l4 3.2V16h-8"/><circle cx="6" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>',
    shield: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l7 3v5.5c0 4.4-3 7.6-7 9.5-4-1.9-7-5.1-7-9.5V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    box: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 8l9-4 9 4v8l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v8"/></svg>',
    card: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/></svg>',
    pin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    phone: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M5 3h3l2 5-2.2 1.4a12 12 0 0 0 5.8 5.8L15 13l5 2v3a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.2A2 2 0 0 1 5 3z"/></svg>',
    spark: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 5.6L19.5 9l-4.4 3.6L16 19l-4-2.8L8 19l.9-6.4L4.5 9l5.7-1.4z"/></svg>',
    medal: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="15" r="5"/><path d="M8.5 10 6 3h12l-2.5 7"/></svg>'
  };

  const socialIcon = {
    instagram: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1" fill="currentColor" stroke="none"/></svg>',
    telegram: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 4.3 18.7 19c-.2 1-.8 1.2-1.6.8l-4.4-3.3-2.1 2c-.2.3-.4.4-.9.4l.3-4.4 8-7.3c.3-.3 0-.5-.5-.2l-9.9 6.2-4.2-1.3c-.9-.3-.9-.9.2-1.3l16.4-6.3c.8-.3 1.5.2 1.3 1z"/></svg>',
    whatsapp: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.2 1.2-1.7 1.2-.4 0-1 0-1.9-.4a11 11 0 0 1-5.4-4.8c-.4-.7-.8-1.6-.8-2.4 0-.8.4-1.3.7-1.6.2-.2.4-.3.6-.3h.5c.2 0 .4 0 .6.4l.7 1.7c.1.2 0 .4-.1.5l-.4.5c-.1.2-.2.3 0 .6.5.8 1.1 1.5 2 2 .3.2.4.2.6 0l.6-.7c.2-.2.3-.2.5-.1l1.6.8c.3.1.4.2.4.4s0 .8-.1 1z"/></svg>',
    x: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 3h3l-6.6 7.6L21.8 21h-5.6l-4.3-5.6L6.7 21H3.6l7-8L2.6 3h5.7l4 5.2z"/></svg>'
  };

  const nf = new Intl.NumberFormat("ar-EG");
  const Fmt = {
    n: (v) => nf.format(Math.round(Number(v) || 0)),
    money: (v) => nf.format(Math.round(Number(v) || 0)) + " تومان",
    date: (iso) => {
      try {
        return new Intl.DateTimeFormat("ar-EG", { dateStyle: "long" }).format(new Date(iso));
      } catch (e) { return ""; }
    },
    time: (iso) => { try { return new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso)); } catch (e) { return ""; } },
    off: (p) => (p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0),
    digits: (v) => String(v == null ? "" : v).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]),
    phone: (v) => Fmt.digits(String(v || "").replace(/\s+/g, " ")),
    stars: (rating) => {
      let out = '<span class="stars">';
      for (let i = 1; i <= 5; i++) out += `<span style="opacity:${rating >= i - 0.25 ? 1 : 0.28}">${I.star}</span>`;
      return out + "</span>";
    }
  };

  /* ---------- cart ---------- */
  const Cart = {
    all: () => { try { return JSON.parse(localStorage.getItem(K_CART)) || []; } catch (e) { return []; } },
    save(list) { localStorage.setItem(K_CART, JSON.stringify(list)); this.sync(); },
    add(p, qty) {
      const list = this.all();
      const hit = list.find((x) => x.slug === p.slug);
      if (hit) hit.qty += qty || 1; else list.push({ slug: p.slug, name: p.name, price: p.price, image: p.image, qty: qty || 1 });
      this.save(list);
    },
    setQty(slug, qty) {
      const list = this.all().map((x) => (x.slug === slug ? { ...x, qty } : x)).filter((x) => x.qty > 0);
      this.save(list);
    },
    remove(slug) { this.save(this.all().filter((x) => x.slug !== slug)); },
    clear() { this.save([]); },
    count: () => Cart.all().reduce((s, x) => s + x.qty, 0),
    subtotal: () => Cart.all().reduce((s, x) => s + x.price * x.qty, 0),
    shipping() { const s = this.subtotal(); return s === 0 || s >= 2000000 ? 0 : 89000; },
    sync() {
      const n = this.count();
      document.querySelectorAll("[data-cart-count]").forEach((el) => {
        el.textContent = Fmt.n(n);
        el.style.display = n ? "grid" : "none";
      });
    }
  };

  function toast(msg, ok) {
    let wrap = document.querySelector(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; document.body.appendChild(wrap); }
    const el = document.createElement("div");
    el.className = "toast " + (ok === false ? "" : "ok");
    el.innerHTML = (ok === false ? "" : I.check) + "<span></span>";
    el.querySelector("span").textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  /* ---------- chrome ---------- */
  function productCard(p) {
    const off = Fmt.off(p);
    return `<article class="product-card">
      <a class="pc-media" href="product.html?slug=${encodeURIComponent(p.slug)}">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        ${off ? `<span class="pc-badge">${Fmt.n(off)}٪</span>` : (p.tags && p.tags[0] === "طازج" ? '<span class="pc-badge new">جديد</span>' : "")}
      </a>
      <button class="pc-fav" aria-label="أضف إلى المفضّلة">${I.heart}</button>
      <div class="pc-body">
        <a class="pc-name" href="product.html?slug=${encodeURIComponent(p.slug)}">${p.name}</a>
        <div class="pc-sub">${p.subtitle || ""}</div>
        <div class="pc-rate">${Fmt.stars(p.rating)}<span>${Fmt.n(p.reviewCount)} نظر</span></div>
        <div class="pc-foot">
          <div class="pc-price">
            ${p.oldPrice ? `<div class="pc-old">${Fmt.money(p.oldPrice)}</div>` : ""}
            <div class="pc-now">${Fmt.money(p.price)}</div>
          </div>
          <button class="pc-add" data-add="${p.slug}" aria-label="افزودن به سبد">${I.cart}</button>
        </div>
      </div>
    </article>`;
  }

  function bindAddButtons(products) {
    document.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const slug = btn.dataset.add;
        const p = products.find((x) => x.slug === slug) || { slug, name: "منتج", price: 0, image: "" };
        Cart.add(p, 1);
        toast(`أُضيف «${p.name}» إلى السلة`);
      });
    });
    document.querySelectorAll(".pc-fav").forEach((btn) => btn.addEventListener("click", () => btn.classList.toggle("on")));
  }

  function renderChrome(data) {
    const { site } = data;
    const top = document.getElementById("topbar");
    if (top) top.innerHTML = `<div class="container">
      <div class="topbar-meta">
        <span>اليوم، ${new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}</span>
        <span class="topbar-sep"></span>
        <span dir="ltr">${I.phone} ${Fmt.phone(site.phone || site.phoneFa)}</span>
      </div>
      <div class="topbar-links">
        <a href="order.html">تتبّع الطلب</a>
        <a href="contact.html">اتصل بنا</a>
        <a href="about.html">من نحن</a>
        <span class="topbar-sep"></span>
        <a href="login.html" id="account-link">${I.user} حساب من</a>
        <a href="cart.html">${I.cart} سلة الشراء</a>
      </div>
    </div>`;

    const head = document.getElementById("header");
    if (head) head.innerHTML = `<div class="container">
      <a class="brand" href="index.html" aria-label="${site.brand}">
        <span class="brand-text">
          <span class="brand-name">${site.brand}</span>
          <span class="brand-tag">${site.tagline}</span>
        </span>
        ${brandMark()}
      </a>
      <form class="search" role="search" id="search-form">
        <button type="submit" aria-label="جستجو">${I.search}</button>
        <input type="search" name="q" placeholder="ابحث في المنتجات وتذكارات المدن والهدايا…" aria-label="بحث">
      </form>
      <div class="header-actions">
        <a class="cart-btn" href="cart.html">
          <span class="cart-ico">${I.cart}<span class="cart-count" data-cart-count>۰</span></span>
          <span>سلة الشراء</span>
        </a>
        <a class="user-btn" href="login.html" aria-label="حسابي">${I.user}</a>
      </div>
    </div>`;

    const nav = document.getElementById("nav");
    if (nav) nav.innerHTML = `<div class="container">
      <ul class="nav-list">
        ${site.nav.map((n) => `<li><a href="${n.href}" class="${n.active ? "active" : ""}">${n.label}${n.label === "تازه‌ها" ? '<span class="new-dot"></span>' : ""}</a></li>`).join("")}
      </ul>
      <a class="all-cats" href="shop.html">كل الأقسام ${I.arrowLeft}</a>
    </div>`;

    const foot = document.getElementById("footer");
    if (foot) foot.innerHTML = `
      <div class="container">
        <div class="footer-main">
          ${site.footer.map((col) => `<div><h4>${col.title}</h4><ul>${col.links.map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join("")}</ul></div>`).join("")}
          <div class="newsletter">
            <h4>النشرة البريدية</h4>
            <p>اشترك في النشرة لتصلك التخفيضات وأحدث المنتجات.</p>
            <form id="newsletter-form">
              <input type="email" required placeholder="بريدك الإلكتروني" aria-label="البريد الإلكتروني">
              <button type="submit">اشتراك</button>
            </form>
            <div class="hint" id="newsletter-msg" style="color:#8fd6b4"></div>
          </div>
          <div class="footer-brand">
            <div class="brand" style="gap:10px">
              <span class="brand-text"><span class="brand-name">${site.brand}</span><span class="brand-tag">${site.tagline}</span></span>
              ${brandMark(44)}
            </div>
            <p>${site.address}<br><span dir="ltr">${Fmt.phone(site.phone || site.phoneFa)}</span></p>
            <div class="socials">${site.socials.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.label}">${socialIcon[s.key] || ""}</a>`).join("")}</div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>جميع الحقوق المادية والمعنوية لهذا الموقع محفوظة لـ ${site.brand}.</span>
          <span>تصميم وتطوير <a href="https://github.com/OmarAbdElAziz2" target="_blank" rel="noopener">عمر عبدالعزيز</a></span>
        </div>
      </div>`;

    const sf = document.getElementById("search-form");
    if (sf) sf.addEventListener("submit", (e) => { e.preventDefault(); const q = new FormData(sf).get("q").trim(); location.href = "shop.html" + (q ? "?q=" + encodeURIComponent(q) : ""); });

    const nf2 = document.getElementById("newsletter-form");
    if (nf2) nf2.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = new FormData(nf2).get("email").trim();
      try { await API.subscribe(email); document.getElementById("newsletter-msg").textContent = "تم تسجيل اشتراكك، شكرًا لك."; nf2.reset(); }
      catch (err) { document.getElementById("newsletter-msg").textContent = "لم يتم التسجيل، حاول مرة أخرى."; }
    });

    const acc = document.getElementById("account-link");
    const s = API.session();
    if (acc && s) acc.innerHTML = `${I.user} ${s.name || "حساب من"}`;
    Cart.sync();
  }

  function brandMark(size) {
    const w = size || 52;
    return `<svg class="brand-mark" width="${w}" height="${w}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="30" stroke="#e2a33e" stroke-width="1.6" opacity=".55"/>
      <path d="M32 8l7 12 13 2-9.5 9.6 2.4 13.4L32 39l-12.9 6 2.4-13.4L12 22l13-2z" fill="#103a38" stroke="#e2a33e" stroke-width="1.4"/>
      <path d="M32 22c3.6 2.4 5.4 5.4 5.4 9S35.6 37.6 32 40c-3.6-2.4-5.4-5.4-5.4-9s1.8-6.6 5.4-9z" fill="#e2a33e" opacity=".92"/>
      <circle cx="32" cy="31" r="2.4" fill="#0b2c2b"/>
    </svg>`;
  }

  window.SAFAR = { Fmt, Cart, toast, productCard, bindAddButtons, renderChrome, I, socialIcon, brandMark };
})();
