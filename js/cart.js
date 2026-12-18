(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  const panel = document.getElementById("cart-panel"), sum = document.getElementById("cart-summary");

  function draw() {
    const items = S.Cart.all();
    if (!items.length) {
      panel.innerHTML = `<div class="empty"><h3>سلة الشراء فارغة</h3><p>اختر منتجًا من المتجر ليظهر هنا.</p><a class="btn btn-amber" href="shop.html" style="margin-top:14px">اذهب إلى المتجر</a></div>`;
      sum.innerHTML = `<h3>ملخّص الطلب</h3><div class="sum-row"><span>عدد القطع</span><span>0</span></div><div class="sum-row total"><span>المبلغ المستحق</span><span>0 تومان</span></div>`;
      return;
    }
    panel.innerHTML = items.map((it) => `
      <div class="cart-line" data-slug="${it.slug}">
        <img src="${it.image}" alt="${it.name}">
        <div><div class="nm">${it.name}</div><div class="sb">${F.money(it.price)} · متوفر في المخزون</div>
          <button class="rm" data-rm="${it.slug}">إزالة من السلة</button></div>
        <div class="qty"><button data-dec="${it.slug}">−</button><span>${F.n(it.qty)}</span><button data-inc="${it.slug}">+</button></div>
        <div class="pr">${F.money(it.price * it.qty)}</div>
      </div>`).join("");

    const sub = S.Cart.subtotal(), ship = S.Cart.shipping();
    sum.innerHTML = `<h3>ملخّص الطلب</h3>
      <div class="sum-row"><span>عدد القطع</span><span>${F.n(S.Cart.count())}</span></div>
      <div class="sum-row"><span>قيمة المنتجات</span><span>${F.money(sub)}</span></div>
      <div class="sum-row"><span>تكلفة التوصيل</span><span>${ship ? F.money(ship) : "مجاني"}</span></div>
      <div class="sum-row total"><span>المبلغ المستحق</span><span>${F.money(sub + ship)}</span></div>
      <a class="btn btn-amber" href="checkout.html">متابعة وإتمام الطلب</a>
      <a class="btn btn-line" href="shop.html" style="margin-top:8px">مواصلة التسوّق</a>`;
    panel.querySelectorAll("[data-inc]").forEach((b) => b.onclick = () => { const it = S.Cart.all().find((x) => x.slug === b.dataset.inc); S.Cart.setQty(b.dataset.inc, it.qty + 1); draw(); });
    panel.querySelectorAll("[data-dec]").forEach((b) => b.onclick = () => { const it = S.Cart.all().find((x) => x.slug === b.dataset.dec); S.Cart.setQty(b.dataset.dec, it.qty - 1); draw(); });
    panel.querySelectorAll("[data-rm]").forEach((b) => b.onclick = () => { S.Cart.remove(b.dataset.rm); draw(); });
  }
  draw();
})();
