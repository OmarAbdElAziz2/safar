(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const gate = document.getElementById("admin-gate"), app = document.getElementById("admin-app");
  const body = document.getElementById("admin-body");
  const labels = { pending: "در انتظار تأیید", confirmed: "تأیید شده", shipped: "ارسال شده", delivered: "تحویل شده", canceled: "لغو شده" };
  let tab = "orders", token = null;

  async function load() {
    const d = await API.adminData(token);
    document.getElementById("admin-who").textContent = "مدیر فروشگاه · " + new Date().toLocaleDateString("fa-IR");
    document.getElementById("kpis").innerHTML = `
      <div class="kpi"><span>سفارش‌های ثبت‌شده</span><b>${F.n(d.stats.orders)}</b></div>
      <div class="kpi"><span>مجموع فروش</span><b>${F.money(d.stats.revenue)}</b></div>
      <div class="kpi"><span>پیام‌های خوانده‌نشده</span><b>${F.n(d.stats.messages)}</b></div>
      <div class="kpi"><span>عضو خبرنامه</span><b>${F.n(d.stats.subscribers)}</b></div>`;
    document.getElementById("admin-note").textContent = API.isLive()
      ? "این پنل داده‌ها را از API زنده می‌خواند (MongoDB)."
      : "نسخه نمایشی: سفارش‌ها، پیام‌ها و عضویت‌ها در همین مرورگر ذخیره می‌شوند. سرور Express + MongoDB همین داده‌ها را با همان مسیرها برمی‌گرداند.";
    render(d);
  }

  function render(d) {
    if (tab === "orders") {
      body.innerHTML = d.orders.length ? `<div class="table-wrap"><table><thead><tr>
        <th>کد</th><th>تاریخ</th><th>گیرنده</th><th>اقلام</th><th>مبلغ</th><th>پرداخت</th><th>وضعیت</th></tr></thead><tbody>
        ${d.orders.map((o) => `<tr>
          <td style="font-weight:700;direction:ltr">${o.code}</td>
          <td>${F.time(o.createdAt)}</td>
          <td>${o.customer.name}<br><span class="muted" style="direction:ltr;display:inline-block">${o.customer.phone}</span><br><span class="muted">${o.customer.city}</span></td>
          <td class="mini-items">${o.items.map((i) => i.name + " × " + F.n(i.qty)).join("<br>")}</td>
          <td style="font-weight:700">${F.money(o.total)}</td>
          <td>${o.payment === "cod" ? "در محل" : "آنلاین"}</td>
          <td><select class="status-select" data-order="${o.id}">${Object.keys(labels).map((k) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${labels[k]}</option>`).join("")}</select></td>
        </tr>`).join("")}</tbody></table></div>`
        : `<div class="empty"><h3>هنوز سفارشی ثبت نشده</h3><p>وقتی کسی از سایت خرید کند، سفارش اینجا نمایش داده می‌شود.</p></div>`;
      body.querySelectorAll("[data-order]").forEach((sel) => sel.onchange = async () => { await API.adminSetOrderStatus(token, sel.dataset.order, sel.value); S.toast("وضعیت سفارش به‌روز شد"); load(); });
    } else if (tab === "messages") {
      body.innerHTML = d.messages.length ? `<div class="table-wrap"><table><thead><tr>
        <th>تاریخ</th><th>فرستنده</th><th>موضوع</th><th>متن پیام</th><th>وضعیت</th></tr></thead><tbody>
        ${d.messages.map((m) => `<tr>
          <td>${F.time(m.createdAt)}</td>
          <td>${m.name}<br><span class="muted" style="direction:ltr;display:inline-block">${m.phone}</span><br><span class="muted">${m.email || ""}</span></td>
          <td>${m.subject}</td>
          <td style="max-width:340px">${m.body}</td>
          <td><span class="pill ${m.status}">${m.status === "new" ? "جدید" : "خوانده‌شده"}</span>
            ${m.status === "new" ? `<br><button class="rm" data-msg="${m.id}" style="margin-top:6px;border-bottom:1px dashed">علامت خوانده‌شده</button>` : ""}</td>
        </tr>`).join("")}</tbody></table></div>`
        : `<div class="empty"><h3>پیامی ثبت نشده</h3><p>پیام‌های فرم تماس اینجا می‌آید.</p></div>`;
      body.querySelectorAll("[data-msg]").forEach((b) => b.onclick = async () => { await API.adminMarkMessage(token, b.dataset.msg); load(); });
    } else if (tab === "subs") {
      body.innerHTML = d.subscribers.length ? `<div class="table-wrap"><table><thead><tr><th>ایمیل</th><th>تاریخ عضویت</th></tr></thead><tbody>
        ${d.subscribers.map((s) => `<tr><td style="direction:ltr;text-align:right">${s.email}</td><td>${F.time(s.createdAt)}</td></tr>`).join("")}</tbody></table></div>`
        : `<div class="empty"><h3>عضوی در خبرنامه نیست</h3><p>فرم خبرنامه در فوتر سایت.</p></div>`;
    } else {
      body.innerHTML = `<div class="table-wrap"><table><thead><tr><th>محصول</th><th>دسته</th><th>قیمت</th><th>موجودی</th><th>فروش</th><th>امتیاز</th></tr></thead><tbody>
        ${d.products.map((p) => `<tr><td style="font-weight:700">${p.name}<br><span class="muted" style="font-weight:400">${p.subtitle}</span></td><td>${p.category}</td><td>${F.money(p.price)}</td><td>${F.n(p.stock)}</td><td>${F.n(p.sold)}</td><td>${F.n(p.rating)}</td></tr>`).join("")}</tbody></table></div>`;
    }
  }

  function start(session) {
    token = session.token;
    gate.style.display = "none"; app.style.display = "block";
    document.getElementById("admin-logout").style.display = "inline-flex";
    load().catch(() => { API.clearSession(); location.reload(); });
  }

  const session = API.session();
  if (session && session.role === "admin" && session.token) start(session);

  document.getElementById("admin-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target), err = document.getElementById("a-err");
    err.className = "alert";
    try {
      const out = await API.adminLogin(fd.get("email"), fd.get("password"));
      API.setSession({ token: out.token, name: out.user.name, role: "admin" });
      start({ token: out.token });
    } catch (ex) { err.textContent = "ایمیل یا رمز مدیر درست نیست."; err.className = "alert err"; }
  });

  document.getElementById("admin-tabs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-t]");
    if (!b) return;
    tab = b.dataset.t;
    document.querySelectorAll("#admin-tabs button").forEach((x) => x.classList.toggle("on", x === b));
    load();
  });

  document.getElementById("admin-logout").onclick = () => { API.clearSession(); location.reload(); };
})();
