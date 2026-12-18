(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  if (!S.Cart.count()) { location.replace("cart.html"); return; }

  const cities = [...new Set(data.branches.map((b) => b.city))].concat(["مدينة أخرى"]);
  document.getElementById("city-select").innerHTML = cities.map((c) => `<option>${c}</option>`).join("");

  const items = S.Cart.all(), sub = S.Cart.subtotal(), ship = S.Cart.shipping();
  document.getElementById("co-summary").innerHTML = `<h3>طلبك</h3>
    ${items.map((i) => `<div class="sum-row"><span>${i.name} × ${F.n(i.qty)}</span><span>${F.money(i.price * i.qty)}</span></div>`).join("")}
    <div class="sum-row"><span>تكلفة التوصيل</span><span>${ship ? F.money(ship) : "مجاني"}</span></div>
    <div class="sum-row total"><span>المبلغ المستحق</span><span>${F.money(sub + ship)}</span></div>`;

  const form = document.getElementById("checkout-form"), err = document.getElementById("co-err");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const customer = { name: fd.get("name").trim(), phone: fd.get("phone").trim(), email: (fd.get("email") || "").trim(), city: fd.get("city"), address: fd.get("address").trim(), postal: (fd.get("postal") || "").trim() };
    if (customer.name.length < 3) { err.textContent = "اكتب الاسم الكامل."; err.className = "alert err"; return; }
    if (!/^0?9\d{9}$/.test(customer.phone.replace(/\s/g, ""))) { err.textContent = "رقم الجوال غير صحيح (مثال: 09121234567)."; err.className = "alert err"; return; }
    if (customer.address.length < 10) { err.textContent = "اكتب العنوان بتفصيل أكبر."; err.className = "alert err"; return; }
    const btn = document.getElementById("co-submit");
    btn.disabled = true; btn.textContent = "جارٍ التأكيد…";
    try {
      const out = await API.createOrder({ items: items.map((i) => ({ slug: i.slug, qty: i.qty })), customer, payment: fd.get("payment"), note: fd.get("note") || "" });
      S.Cart.clear();
      location.href = "order.html?code=" + encodeURIComponent(out.order.code);
    } catch (ex) {
      err.textContent = "لم يتم تأكيد الطلب. حاول مرة أخرى."; err.className = "alert err";
      btn.disabled = false; btn.textContent = "تأكيد الطلب";
    }
  });
})();
