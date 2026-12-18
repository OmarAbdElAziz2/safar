(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  const box = document.getElementById("order-box");
  const err = document.getElementById("track-err");
  const labels = { pending: "بانتظار التأكيد", confirmed: "مؤكَّد", shipped: "تم الشحن", delivered: "تم التسليم", canceled: "ملغى" };
  const payLabel = { online: "دفع إلكتروني", cod: "الدفع عند الاستلام" };

  async function show(code) {
    try {
      const { order } = await API.getOrder(code);
      box.innerHTML = `<div class="confirm-card" style="text-align:right">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div><h2 style="font-size:19px">طلب رقم <span class="order-code" style="margin:0">${order.code}</span></h2>
          <p class="muted" style="font-size:12px">سُجّل في ${F.time(order.createdAt)}</p></div>
          <span class="pill ${order.status}">${labels[order.status] || order.status}</span>
        </div>
        <div class="confirm-lines">
          ${order.items.map((i) => `<div><span>${i.name} × ${F.n(i.qty)}</span><b>${F.money(i.price * i.qty)}</b></div>`).join("")}
          <div><span>تكلفة التوصيل</span><b>${order.shipping ? F.money(order.shipping) : "مجاني"}</b></div>
          <div style="font-size:15px;padding-top:10px"><span>المبلغ الإجمالي</span><b>${F.money(order.total)}</b></div>
        </div>
        <div class="confirm-lines">
          <div><span>المستلم</span><b>${order.customer.name}</b></div>
          <div><span>الجوال</span><b style="direction:ltr">${order.customer.phone}</b></div>
          <div><span>العنوان</span><b style="max-width:60%;text-align:left">${order.customer.city}، ${order.customer.address}</b></div>
          <div><span>طريقة الدفع</span><b>${payLabel[order.payment] || order.payment}</b></div>
        </div>
        <a class="btn btn-line" href="shop.html" style="margin-top:18px">مواصلة التسوّق</a>
      </div>`;
    } catch (e) {
      box.innerHTML = "";
      err.textContent = "لا يوجد طلب بهذا الرقم. تحقّق من الرقم وحاول مرة أخرى.";
      err.className = "alert err";
    }
  }

  document.getElementById("track-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const code = new FormData(e.target).get("code").trim();
    if (code) { history.replaceState(null, "", "order.html?code=" + encodeURIComponent(code)); show(code); }
  });

  const initial = new URLSearchParams(location.search).get("code");
  if (initial) { document.querySelector("#track-form input").value = initial; show(initial); }
})();
