(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  const box = document.getElementById("order-box");
  const err = document.getElementById("track-err");
  const labels = { pending: "در انتظار تأیید", confirmed: "تأیید شده", shipped: "ارسال شده", delivered: "تحویل شده", canceled: "لغو شده" };
  const payLabel = { online: "پرداخت آنلاین", cod: "پرداخت در محل" };

  async function show(code) {
    try {
      const { order } = await API.getOrder(code);
      box.innerHTML = `<div class="confirm-card" style="text-align:right">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
          <div><h2 style="font-size:19px">سفارش <span class="order-code" style="margin:0">${order.code}</span></h2>
          <p class="muted" style="font-size:12px">ثبت شده در ${F.time(order.createdAt)}</p></div>
          <span class="pill ${order.status}">${labels[order.status] || order.status}</span>
        </div>
        <div class="confirm-lines">
          ${order.items.map((i) => `<div><span>${i.name} × ${F.n(i.qty)}</span><b>${F.money(i.price * i.qty)}</b></div>`).join("")}
          <div><span>هزینه ارسال</span><b>${order.shipping ? F.money(order.shipping) : "رایگان"}</b></div>
          <div style="font-size:15px;padding-top:10px"><span>مبلغ کل</span><b>${F.money(order.total)}</b></div>
        </div>
        <div class="confirm-lines">
          <div><span>گیرنده</span><b>${order.customer.name}</b></div>
          <div><span>موبایل</span><b style="direction:ltr">${order.customer.phone}</b></div>
          <div><span>نشانی</span><b style="max-width:60%;text-align:left">${order.customer.city}، ${order.customer.address}</b></div>
          <div><span>روش پرداخت</span><b>${payLabel[order.payment] || order.payment}</b></div>
        </div>
        <a class="btn btn-line" href="shop.html" style="margin-top:18px">ادامه خرید</a>
      </div>`;
    } catch (e) {
      box.innerHTML = "";
      err.textContent = "سفارشی با این کد پیدا نشد. کد را بررسی کنید.";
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
