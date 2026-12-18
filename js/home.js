(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);

  /* hero slider */
  const hero = document.getElementById("hero");
  const dots = document.getElementById("hero-dots");
  let idx = 0, timer = null;
  hero.querySelectorAll(".hero-slide").forEach((n) => n.remove());
  data.heroSlides.forEach((s, i) => {
    const el = document.createElement("div");
    el.className = "hero-slide" + (i === 0 ? " active" : "");
    el.innerHTML = `<img src="${s.image}" alt="${s.title}" ${i ? 'loading="lazy"' : ""}>
      <div class="hero-copy">
        <div class="hero-kicker">${data.site.tagline}</div>
        <h1>${s.title}</h1>
        <h2>${s.subtitle}</h2>
        <p>${s.text}</p>
        <a class="btn btn-amber" href="${s.href}">${s.cta}
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M14 6l-6 6 6 6"/></svg>
        </a>
      </div>`;
    hero.appendChild(el);
  });
  data.heroSlides.forEach((s, i) => {
    const b = document.createElement("button");
    b.className = i === 0 ? "active" : "";
    b.setAttribute("aria-label", "الشريحة " + (i + 1));
    b.addEventListener("click", () => go(i));
    dots.appendChild(b);
  });
  document.getElementById("hero-prev").innerHTML = S.I.arrowRight;
  document.getElementById("hero-next").innerHTML = S.I.arrowLeft;
  function go(n) {
    const slides = hero.querySelectorAll(".hero-slide");
    idx = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("active", i === idx));
    dots.querySelectorAll("button").forEach((d, i) => d.classList.toggle("active", i === idx));
  }
  document.getElementById("hero-prev").addEventListener("click", () => { go(idx - 1); restart(); });
  document.getElementById("hero-next").addEventListener("click", () => { go(idx + 1); restart(); });
  function restart() { clearInterval(timer); timer = setInterval(() => go(idx + 1), 6500); }
  restart();

  /* categories */
  const catItem = (c) => `<a class="cat-item" href="shop.html?category=${c.slug}">
      <span class="cat-thumb"><img src="${c.image}" alt="${c.name}" loading="lazy"></span>
      <span class="cat-name">${c.name}</span>
    </a>`;
  document.getElementById("cat-primary").innerHTML = data.categories.primary.map(catItem).join("");
  document.getElementById("cat-popular").innerHTML = data.categories.popular.map(catItem).join("");

  /* promos */
  document.getElementById("promo-row").innerHTML = data.banners
    .filter((b) => b.theme !== "wide")
    .map((b) => `<a class="promo ${b.theme}" href="${b.href}">
      <img src="${b.image}" alt="${b.title}" loading="lazy">
      <h3>${b.title}</h3>
      <p>${b.subtitle}</p>
      <span class="btn btn-amber">${b.cta}</span>
    </a>`).join("");

  /* featured products */
  const feat = await API.getProducts({ featured: true, limit: 6 });
  const list = (feat.products || []).slice(0, 6);
  document.getElementById("featured").innerHTML = list.map(S.productCard).join("");
  S.bindAddButtons(list);

  /* wide banner */
  const wide = data.banners.find((b) => b.theme === "wide");
  if (wide) document.getElementById("wide-banner").innerHTML = `
    <img src="${wide.image}" alt="${wide.title}" loading="lazy">
    <div>
      <h3>${wide.title}</h3>
      <p>${wide.subtitle}</p>
      <a class="btn btn-amber" href="${wide.href}">${wide.cta}</a>
    </div>`;
})();
