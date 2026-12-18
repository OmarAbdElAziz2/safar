(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  const slug = new URLSearchParams(location.search).get("slug");
  const box = document.getElementById("pd");
  let out;
  try { out = await API.getProduct(slug); }
  catch (e) {
    box.innerHTML = `<div class="empty"><h3>محصول پیدا نشد</h3><p>ممکن است حذف شده باشد.</p><a class="btn btn-dark" href="shop.html">بازگشت به فروشگاه</a></div>`;
    return;
  }
  const p = out.product, related = out.related || [];
  const off = F.off(p);
  const cat = data.categories.primary.find((c) => c.slug === p.category) || data.categories.popular.find((c) => c.slug === p.category);
  document.title = p.name + " | SAFAR";
  document.getElementById("crumb-name").textContent = p.name;
  if (cat) { document.getElementById("crumb-cat").textContent = cat.name; document.getElementById("crumb-cat").href = "shop.html?category=" + cat.slug; }

  box.innerHTML = `
    <div>
      <div class="pd-media"><img src="${p.image}" alt="${p.name}"></div>
      <div class="pd-thumbs">
        <img class="on" src="${p.image}" alt="${p.name}">
        ${related.slice(0, 2).map((r) => `<img src="${r.image}" alt="${r.name}" data-slug="${r.slug}">`).join("")}
      </div>
    </div>
    <div>
      <h1>${p.name}</h1>
      <div class="pd-sub">${p.subtitle || ""}</div>
      <div class="pd-rate">${F.stars(p.rating)} <b style="color:var(--ink)">${F.n(p.rating)}</b> <span>از ${F.n(p.reviewCount)} نظر ثبت‌شده</span></div>
      <div class="pd-price-box">
        <div>
          ${p.oldPrice ? `<div class="pd-old">${F.money(p.oldPrice)}</div>` : ""}
          <div class="pd-price">${F.money(p.price)}</div>
        </div>
        ${off ? `<span class="pd-off">${F.n(off)}٪ تخفیف</span>` : ""}
      </div>
      <div class="pd-actions">
        <div class="qty"><button id="q-minus">−</button><span id="q-val">۱</span><button id="q-plus">+</button></div>
        <button class="btn btn-amber" id="add-btn">افزودن به سبد خرید</button>
        <button class="btn btn-line" id="buy-btn">خرید فوری</button>
      </div>
      <div class="pd-meta">
        <div><b>اصالت:</b><span>${p.origin}</span></div>
        <div><b>وزن / اندازه:</b><span>${p.weight}</span></div>
        <div><b>موجودی:</b><span>${p.stock > 0 ? F.n(p.stock) + " عدد در انبار" : "ناموجود"}</span></div>
        <div><b>ارسال:</b><span>${data.site.shippingNote}</span></div>
      </div>
    </div>`;

  let qty = 1;
  const qv = document.getElementById("q-val");
  document.getElementById("q-plus").onclick = () => { qty++; qv.textContent = F.n(qty); };
  document.getElementById("q-minus").onclick = () => { qty = Math.max(1, qty - 1); qv.textContent = F.n(qty); };
  document.getElementById("add-btn").onclick = () => { S.Cart.add(p, qty); S.toast(`«${p.name}» به سبد خرید اضافه شد`); };
  document.getElementById("buy-btn").onclick = () => { S.Cart.add(p, qty); location.href = "cart.html"; };
  document.querySelectorAll(".pd-thumbs img[data-slug]").forEach((img) => img.onclick = () => { location.href = "product.html?slug=" + encodeURIComponent(img.dataset.slug); });

  const tabs = {
    desc: `<h3 style="font-size:15px;margin-bottom:10px">درباره ${p.name}</h3><p class="prose">${p.description}</p>
           <p class="prose" style="margin-top:12px">${data.site.brand} این محصول را از تولیدکننده‌های شناخته‌شده ${p.origin} تهیه می‌کند و با بسته‌بندی محافظ و کارت اصالت ارسال می‌شود.</p>`,
    spec: `<table style="min-width:auto"><tbody>
        <tr><th style="width:160px">دسته‌بندی</th><td>${cat ? cat.name : "-"}</td></tr>
        <tr><th>منطقه تولید</th><td>${p.origin}</td></tr>
        <tr><th>وزن / اندازه</th><td>${p.weight}</td></tr>
        <tr><th>موجودی انبار</th><td>${F.n(p.stock)} عدد</td></tr>
        <tr><th>تعداد فروش</th><td>${F.n(p.sold)} عدد</td></tr>
        <tr><th>گارانتی</th><td>ضمانت اصالت و بازگشت ۷ روزه</td></tr>
      </tbody></table>`,
    rev: data.reviews.map((r) => `<div class="review"><b>${r.name}</b> <span class="meta">${r.city} · ${F.digits(String(r.date).replace(/-/g, "/"))}</span> ${F.stars(r.rating)}<p>${r.text}</p></div>`).join("")
  };
  const body = document.getElementById("tab-body");
  body.innerHTML = tabs.desc;
  document.querySelectorAll("#tabs button").forEach((b) => b.onclick = () => {
    document.querySelectorAll("#tabs button").forEach((x) => x.classList.remove("on"));
    b.classList.add("on");
    body.innerHTML = tabs[b.dataset.tab];
  });

  document.getElementById("related").innerHTML = related.map(S.productCard).join("");
  S.bindAddButtons(related);
})();
