(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  if (!S.Cart.count()) { location.replace("cart.html"); return; }

  const cities = [...new Set(data.branches.map((b) => b.city))].concat(["شهر دیگر"]);
  document.getElementById("city-select").innerHTML = cities.map((c) => `<option>${c}</option>`).join("");

  const items = S.Cart.all(), sub = S.Cart.subtotal(), ship = S.Cart.shipping();
  document.getElementById("co-summary").innerHTML = `<h3>سفارش شما</h3>
    ${items.map((i) => `<div class="sum-row"><span>${i.name} × ${F.n(i.qty)}</span><span>${F.money(i.price * i.qty)}</span></div>`).join("")}
    <div class="sum-row"><span>هزینه ارسال</span><span>${ship ? F.money(ship) : "رایگان"}</span></div>
    <div class="sum-row total"><span>مبلغ قابل پرداخت</span><span>${F.money(sub + ship)}</span></div>`;

  const form = document.getElementById("checkout-form"), err = document.getElementById("co-err");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const customer = { name: fd.get("name").trim(), phone: fd.get("phone").trim(), email: (fd.get("email") || "").trim(), city: fd.get("city"), address: fd.get("address").trim(), postal: (fd.get("postal") || "").trim() };
    if (customer.name.length < 3) { err.textContent = "نام و نام خانوادگی را کامل وارد کنید."; err.className = "alert err"; return; }
    if (!/^0?9\d{9}$/.test(customer.phone.replace(/\s/g, ""))) { err.textContent = "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۱۲۳۴۵۶۷)."; err.className = "alert err"; return; }
    if (customer.address.length < 10) { err.textContent = "نشانی را کامل‌تر بنویسید."; err.className = "alert err"; return; }
    const btn = document.getElementById("co-submit");
    btn.disabled = true; btn.textContent = "در حال ثبت…";
    try {
      const out = await API.createOrder({ items: items.map((i) => ({ slug: i.slug, qty: i.qty })), customer, payment: fd.get("payment"), note: fd.get("note") || "" });
      S.Cart.clear();
      location.href = "order.html?code=" + encodeURIComponent(out.order.code);
    } catch (ex) {
      err.textContent = "ثبت سفارش انجام نشد. دوباره تلاش کنید."; err.className = "alert err";
      btn.disabled = false; btn.textContent = "ثبت نهایی سفارش";
    }
  });
})();
