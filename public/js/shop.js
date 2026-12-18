(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  const params = new URLSearchParams(location.search);
  const state = { category: params.get("category") || "", q: params.get("q") || "", sort: params.get("sort") || "", group: params.get("group") || "", origin: params.get("origin") || "" };

  const catName = (slug) => {
    const c = data.categories.primary.find((x) => x.slug === slug) || data.categories.popular.find((x) => x.slug === slug);
    return c ? c.name : "";
  };
  const title = document.getElementById("shop-title");
  const sub = document.getElementById("shop-sub");
  if (state.q) { title.textContent = `نتیجه جستجو: «${state.q}»`; sub.textContent = "محصولات مطابق با جستجوی شما"; }
  else if (state.group === "city") { title.textContent = "سوغات شهرهای ایران"; sub.textContent = "از تبریز تا اصفهان و شیراز؛ سوغات هر شهر را انتخاب کنید"; }
  else if (state.category) { title.textContent = catName(state.category); sub.textContent = "محصولات دسته " + catName(state.category); }
  document.getElementById("crumb-now").textContent = title.textContent;

  async function render() {
    const q = { sort: state.sort || undefined, q: state.q || undefined };
    if (state.category) q.category = state.category;
    let out = await API.getProducts(q);
    let list = out.products || [];
    if (state.group === "city" && state.origin) list = list.filter((p) => p.origin === state.origin);

    /* category counts */
    const all = await API.getProducts({});
    const counts = {};
    (all.products || []).forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
    document.getElementById("filter-cats").innerHTML =
      `<li><a href="shop.html" class="${!state.category ? "active" : ""}">همه محصولات <span>${F.n((all.products || []).length)}</span></a></li>` +
      data.categories.primary.map((c) => `<li><a href="shop.html?category=${c.slug}" class="${state.category === c.slug ? "active" : ""}">${c.name} <span>${F.n(counts[c.slug] || 0)}</span></a></li>`).join("");

    document.querySelectorAll("#filter-sort a").forEach((a) => {
      a.classList.toggle("active", (a.dataset.sort || "") === state.sort);
      a.onclick = (e) => { e.preventDefault(); state.sort = a.dataset.sort; document.getElementById("sort-select").value = state.sort; render(); };
    });
    document.getElementById("sort-select").value = state.sort;

    /* city chips */
    const chips = document.getElementById("chips");
    if (state.group === "city") {
      const origins = [...new Set((all.products || []).map((p) => p.origin))];
      chips.innerHTML = `<a class="chip ${!state.origin ? "active" : ""}" href="shop.html?group=city">همه شهرها</a>` +
        origins.map((o) => `<a class="chip ${state.origin === o ? "active" : ""}" href="shop.html?group=city&origin=${encodeURIComponent(o)}">${o.split("،")[0]}</a>`).join("");
      chips.style.display = "flex";
    } else chips.style.display = "none";

    document.getElementById("count").textContent = `${F.n(list.length)} محصول`;
    document.getElementById("shop-grid").innerHTML = list.map(S.productCard).join("");
    document.getElementById("shop-empty").style.display = list.length ? "none" : "block";
    S.bindAddButtons(list);
  }

  document.getElementById("sort-select").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  render();
})();
