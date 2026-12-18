(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  const card = document.getElementById("login-card"), acc = document.getElementById("account-card");

  async function showAccount(token) {
    const out = await API.me(token);
    card.style.display = "none";
    acc.style.display = "block";
    const labels = { pending: "در انتظار تأیید", confirmed: "تأیید شده", shipped: "ارسال شده", delivered: "تحویل شده", canceled: "لغو شده" };
    acc.innerHTML = `<h1 style="text-align:right">سلام ${out.user.name}</h1>
      <p class="sub" style="text-align:right">${out.user.email}${out.user.phone ? " · " + out.user.phone : ""}</p>
      <h3 style="font-size:15px;margin:18px 0 10px">سفارش‌های من</h3>
      ${(out.orders || []).length ? `<div class="table-wrap"><table><thead><tr><th>کد</th><th>تاریخ</th><th>مبلغ</th><th>وضعیت</th></tr></thead><tbody>
        ${out.orders.map((o) => `<tr><td><a href="order.html?code=${o.code}" style="color:var(--amber-600);font-weight:700">${o.code}</a></td><td>${F.date(o.createdAt)}</td><td>${F.money(o.total)}</td><td><span class="pill ${o.status}">${labels[o.status] || o.status}</span></td></tr>`).join("")}
      </tbody></table></div>` : `<p class="muted" style="font-size:13px">هنوز سفارشی ثبت نکرده‌اید. <a href="shop.html" style="color:var(--amber-600)">شروع خرید</a></p>`}
      <button class="btn btn-line" id="logout" style="margin-top:18px">خروج از حساب</button>`;
    document.getElementById("logout").onclick = () => { API.clearSession(); location.reload(); };
  }

  const session = API.session();
  if (session && session.role === "admin" && session.token) { location.replace("admin.html"); return; }
  if (session && session.token) { showAccount(session.token).catch(() => API.clearSession()); }

  document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const err = document.getElementById("l-err");
    err.className = "alert";
    try {
      const out = await API.login(fd.get("email"), fd.get("password"));
      API.setSession({ token: out.token, name: out.user.name, role: out.user.role });
      if (out.user.role === "admin") location.href = "admin.html";
      else showAccount(out.token);
    } catch (ex) {
      err.textContent = "ایمیل یا رمز عبور درست نیست.";
      err.className = "alert err";
    }
  });
})();
