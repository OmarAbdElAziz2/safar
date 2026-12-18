(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  const slug = new URLSearchParams(location.search).get("slug");
  const box = document.getElementById("pd");
  let out;
  try { out = await API.getProduct(slug); }
  catch (e) {
    box.innerHTML = `<div class="empty"><h3>لم نجد المنتج</h3><p>ربما أُزيل من المتجر.</p><a class="btn btn-dark" href="shop.html">العودة إلى المتجر</a></div>`;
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
      <div class="pd-rate">${F.stars(p.rating)} <b style="color:var(--ink)">${F.n(p.rating)}</b> <span>من ${F.n(p.reviewCount)} تقييمًا</span></div>
      <div class="pd-price-box">
        <div>
          ${p.oldPrice ? `<div class="pd-old">${F.money(p.oldPrice)}</div>` : ""}
          <div class="pd-price">${F.money(p.price)}</div>
        </div>
        ${off ? `<span class="pd-off">خصم ${F.n(off)}٪</span>` : ""}
      </div>
      <div class="pd-actions">
        <div class="qty"><button id="q-minus">−</button><span id="q-val">1</span><button id="q-plus">+</button></div>
        <button class="btn btn-amber" id="add-btn">أضف إلى السلة</button>
        <button class="btn btn-line" id="buy-btn">شراء فوري</button>
      </div>
      <div class="pd-meta">
        <div><b>المنشأ:</b><span>${p.origin}</span></div>
        <div><b>الوزن / المقاس:</b><span>${p.weight}</span></div>
        <div><b>المخزون:</b><span>${p.stock > 0 ? F.n(p.stock) + " قطعة متوفرة" : "غير متوفر"}</span></div>
        <div><b>التوصيل:</b><span>${data.site.shippingNote}</span></div>
      </div>
    </div>`;

  let qty = 1;
  const qv = document.getElementById("q-val");
  document.getElementById("q-plus").onclick = () => { qty++; qv.textContent = F.n(qty); };
  document.getElementById("q-minus").onclick = () => { qty = Math.max(1, qty - 1); qv.textContent = F.n(qty); };
  document.getElementById("add-btn").onclick = () => { S.Cart.add(p, qty); S.toast(`أُضيف «${p.name}» إلى السلة`); };
  document.getElementById("buy-btn").onclick = () => { S.Cart.add(p, qty); location.href = "cart.html"; };
  document.querySelectorAll(".pd-thumbs img[data-slug]").forEach((img) => img.onclick = () => { location.href = "product.html?slug=" + encodeURIComponent(img.dataset.slug); });

  const tabs = {
    desc: `<h3 style="font-size:15px;margin-bottom:10px">عن ${p.name}</h3><p class="prose">${p.description}</p>
           <p class="prose" style="margin-top:12px">يوفّر ${data.site.brand} هذا المنتج من منتجين معروفين في ${p.origin}، ويُرسل بتغليف واقٍ وبطاقة أصالة.</p>`,
    spec: `<table style="min-width:auto"><tbody>
        <tr><th style="width:160px">القسم</th><td>${cat ? cat.name : "-"}</td></tr>
        <tr><th>منطقة الإنتاج</th><td>${p.origin}</td></tr>
        <tr><th>الوزن / المقاس</th><td>${p.weight}</td></tr>
        <tr><th>المخزون</th><td>${F.n(p.stock)} قطعة</td></tr>
        <tr><th>عدد المبيعات</th><td>${F.n(p.sold)} قطعة</td></tr>
        <tr><th>الضمان</th><td>ضمان الأصالة وإرجاع خلال 7 أيام</td></tr>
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
