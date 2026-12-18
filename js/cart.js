(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  const panel = document.getElementById("cart-panel"), sum = document.getElementById("cart-summary");

  function draw() {
    const items = S.Cart.all();
    if (!items.length) {
      panel.innerHTML = `<div class="empty"><h3>سبد خرید خالی است</h3><p>از فروشگاه محصولی انتخاب کنید تا اینجا نمایش داده شود.</p><a class="btn btn-amber" href="shop.html" style="margin-top:14px">رفتن به فروشگاه</a></div>`;
      sum.innerHTML = `<h3>جمع سفارش</h3><div class="sum-row"><span>تعداد اقلام</span><span>۰</span></div><div class="sum-row total"><span>مبلغ قابل پرداخت</span><span>۰ تومان</span></div>`;
      return;
    }
    panel.innerHTML = items.map((it) => `
      <div class="cart-line" data-slug="${it.slug}">
        <img src="${it.image}" alt="${it.name}">
        <div><div class="nm">${it.name}</div><div class="sb">${F.money(it.price)} · موجود در انبار</div>
          <button class="rm" data-rm="${it.slug}">حذف از سبد</button></div>
        <div class="qty"><button data-dec="${it.slug}">−</button><span>${F.n(it.qty)}</span><button data-inc="${it.slug}">+</button></div>
        <div class="pr">${F.money(it.price * it.qty)}</div>
      </div>`).join("");

    const sub = S.Cart.subtotal(), ship = S.Cart.shipping();
    sum.innerHTML = `<h3>جمع سفارش</h3>
      <div class="sum-row"><span>تعداد اقلام</span><span>${F.n(S.Cart.count())} عدد</span></div>
      <div class="sum-row"><span>مبلغ کالاها</span><span>${F.money(sub)}</span></div>
      <div class="sum-row"><span>هزینه ارسال</span><span>${ship ? F.money(ship) : "رایگان"}</span></div>
      <div class="sum-row total"><span>مبلغ قابل پرداخت</span><span>${F.money(sub + ship)}</span></div>
      <a class="btn btn-amber" href="checkout.html">ادامه و ثبت سفارش</a>
      <a class="btn btn-line" href="shop.html" style="margin-top:8px">ادامه خرید</a>`;
    panel.querySelectorAll("[data-inc]").forEach((b) => b.onclick = () => { const it = S.Cart.all().find((x) => x.slug === b.dataset.inc); S.Cart.setQty(b.dataset.inc, it.qty + 1); draw(); });
    panel.querySelectorAll("[data-dec]").forEach((b) => b.onclick = () => { const it = S.Cart.all().find((x) => x.slug === b.dataset.dec); S.Cart.setQty(b.dataset.dec, it.qty - 1); draw(); });
    panel.querySelectorAll("[data-rm]").forEach((b) => b.onclick = () => { S.Cart.remove(b.dataset.rm); draw(); });
  }
  draw();
})();
