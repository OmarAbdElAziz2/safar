/* SAFAR admin dashboard: orders, messages, subscribers and full CRUD over the content. */
(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const gate = document.getElementById("admin-gate"), app = document.getElementById("admin-app");
  const body = document.getElementById("admin-body"), bar = document.getElementById("admin-bar");
  const labels = { pending: "در انتظار تأیید", confirmed: "تأیید شده", shipped: "ارسال شده", delivered: "تحویل شده", canceled: "لغو شده" };
  const state = { tab: "orders", token: null, d: null };
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const catName = (slug) => {
    const c = (state.d.categories || []).find((x) => x.slug === slug);
    return c ? c.name : slug;
  };

  async function load() {
    state.d = await API.adminData(state.token);
    document.getElementById("admin-who").textContent = "مدیر فروشگاه · " + new Intl.DateTimeFormat("fa-IR", { dateStyle: "full" }).format(new Date());
    const st = state.d.stats;
    document.getElementById("kpis").innerHTML = `
      <div class="kpi"><span>سفارش‌های ثبت‌شده</span><b>${F.n(st.orders)}</b></div>
      <div class="kpi"><span>مجموع فروش</span><b>${F.money(st.revenue)}</b></div>
      <div class="kpi"><span>پیام‌های خوانده‌نشده</span><b>${F.n(st.messages)}</b></div>
      <div class="kpi"><span>محصولات فعال</span><b>${F.n(st.products)}</b></div>`;
    document.getElementById("admin-note").textContent = API.isLive()
      ? "این پنل داده‌ها را از API زنده می‌خواند و می‌نویسد (Express + MongoDB)."
      : "نسخه نمایشی: همه تغییرات این پنل در همین مرورگر ذخیره می‌شوند و بعد از بستن صفحه هم باقی می‌مانند. سرور Express + MongoDB همین مسیرها را با همان شکل داده برمی‌گرداند.";
    render();
  }

  function table(head, rows) {
    return `<div class="table-wrap"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  const empty = (t, p) => `<div class="empty"><h3>${t}</h3><p>${p}</p></div>`;
  const thumb = (src) => `<img src="${esc(src)}" alt="" style="width:44px;height:44px;border-radius:8px;object-fit:cover">`;

  function render() {
    const d = state.d;
    bar.innerHTML = "";
    if (state.tab === "orders") {
      body.innerHTML = d.orders.length ? table(["کد", "تاریخ", "گیرنده", "اقلام", "مبلغ", "پرداخت", "وضعیت"], d.orders.map((o) => `<tr>
        <td style="font-weight:700;direction:ltr">${esc(o.code)}</td>
        <td>${F.time(o.createdAt)}</td>
        <td>${esc(o.customer.name)}<br><span class="muted" dir="ltr" style="display:inline-block">${F.phone(o.customer.phone)}</span><br><span class="muted">${esc(o.customer.city)}</span></td>
        <td class="mini-items">${o.items.map((i) => esc(i.name) + " × " + F.n(i.qty)).join("<br>")}</td>
        <td style="font-weight:700">${F.money(o.total)}</td>
        <td>${o.payment === "cod" ? "در محل" : "آنلاین"}</td>
        <td><select class="status-select" data-order="${esc(o.id || o._id)}">${Object.keys(labels).map((k) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${labels[k]}</option>`).join("")}</select></td>
      </tr>`).join("")) : empty("هنوز سفارشی ثبت نشده", "وقتی کسی از سایت خرید کند، سفارش اینجا نمایش داده می‌شود.");
      body.querySelectorAll("[data-order]").forEach((sel) => sel.onchange = async () => {
        await API.adminSetOrderStatus(state.token, sel.dataset.order, sel.value);
        S.toast("وضعیت سفارش به‌روز شد"); load();
      });
    } else if (state.tab === "products") {
      bar.innerHTML = `<span class="hint">${F.n(d.products.length)} محصول</span><button class="btn btn-sm btn-amber" id="add-product">افزودن محصول</button>`;
      document.getElementById("add-product").onclick = () => openForm("product", null);
      body.innerHTML = table(["تصویر", "نام", "دسته", "قیمت", "موجودی", "فروش", "امتیاز", "عملیات"], d.products.map((p) => `<tr>
        <td>${thumb(p.image)}</td>
        <td style="font-weight:700">${esc(p.name)}<br><span class="muted" style="font-weight:400">${esc(p.subtitle)}</span></td>
        <td>${esc(catName(p.category))}</td>
        <td>${F.money(p.price)}${p.oldPrice ? `<br><span class="muted" style="text-decoration:line-through;font-size:11px">${F.money(p.oldPrice)}</span>` : ""}</td>
        <td>${F.n(p.stock)}</td><td>${F.n(p.sold)}</td><td>${F.n(p.rating)}</td>
        <td><div class="row-actions"><button class="link-act" data-edit-product="${esc(p.slug)}">ویرایش</button><button class="link-act danger" data-del-product="${esc(p.slug)}">حذف</button></div></td>
      </tr>`).join(""));
      body.querySelectorAll("[data-edit-product]").forEach((b) => b.onclick = () => openForm("product", d.products.find((p) => p.slug === b.dataset.editProduct)));
      body.querySelectorAll("[data-del-product]").forEach((b) => b.onclick = () => {
        const p = d.products.find((x) => x.slug === b.dataset.delProduct);
        confirmDelete(`محصول «${p.name}» حذف شود؟`, async () => { await API.adminDeleteProduct(state.token, p.slug); S.toast("محصول حذف شد"); load(); });
      });
    } else if (state.tab === "categories") {
      bar.innerHTML = `<span class="hint">${F.n(d.categories.length)} دسته</span><button class="btn btn-sm btn-amber" id="add-cat">افزودن دسته</button>`;
      document.getElementById("add-cat").onclick = () => openForm("category", null);
      body.innerHTML = table(["تصویر", "نام", "جای نمایش", "ترتیب", "عملیات"], d.categories.map((c) => `<tr>
        <td>${thumb(c.image)}</td><td style="font-weight:700">${esc(c.name)}</td>
        <td>${c.group === "primary" ? "ردیف اصلی صفحه اصلی" : "ردیف پرفروش‌ها"}</td><td>${F.n(c.order)}</td>
        <td><div class="row-actions"><button class="link-act" data-edit-cat="${esc(c.slug)}|${esc(c.group)}">ویرایش</button><button class="link-act danger" data-del-cat="${esc(c.slug)}|${esc(c.group)}">حذف</button></div></td>
      </tr>`).join(""));
      body.querySelectorAll("[data-edit-cat]").forEach((b) => b.onclick = () => { const [slug, group] = b.dataset.editCat.split("|"); openForm("category", d.categories.find((c) => c.slug === slug && c.group === group)); });
      body.querySelectorAll("[data-del-cat]").forEach((b) => b.onclick = () => {
        const [slug, group] = b.dataset.delCat.split("|");
        const c = d.categories.find((x) => x.slug === slug && x.group === group);
        confirmDelete(`دسته «${c.name}» حذف شود؟`, async () => { await API.adminDeleteCategory(state.token, slug, group); S.toast("دسته حذف شد"); load(); });
      });
    } else if (state.tab === "branches") {
      bar.innerHTML = `<span class="hint">${F.n(d.branches.length)} شعبه</span><button class="btn btn-sm btn-amber" id="add-branch">افزودن شعبه</button>`;
      document.getElementById("add-branch").onclick = () => openForm("branch", null);
      body.innerHTML = table(["شهر", "شعبه", "نشانی", "تلفن", "ساعات", "عملیات"], d.branches.map((b) => `<tr>
        <td style="font-weight:700">${esc(b.city)}</td><td>${esc(b.name)}</td><td style="max-width:280px">${esc(b.address)}</td>
        <td dir="ltr">${F.phone(b.phone)}</td><td>${esc(b.hours)}</td>
        <td><div class="row-actions"><button class="link-act" data-edit-branch="${esc(b.id)}">ویرایش</button><button class="link-act danger" data-del-branch="${esc(b.id)}">حذف</button></div></td>
      </tr>`).join(""));
      body.querySelectorAll("[data-edit-branch]").forEach((x) => x.onclick = () => openForm("branch", d.branches.find((b) => b.id === x.dataset.editBranch)));
      body.querySelectorAll("[data-del-branch]").forEach((x) => x.onclick = () => {
        const b = d.branches.find((y) => y.id === x.dataset.delBranch);
        confirmDelete(`شعبه «${b.name}» حذف شود؟`, async () => { await API.adminDeleteBranch(state.token, b.id); S.toast("شعبه حذف شد"); load(); });
      });
    } else if (state.tab === "reviews") {
      bar.innerHTML = `<span class="hint">${F.n(d.reviews.length)} نظر</span><button class="btn btn-sm btn-amber" id="add-rev">افزودن نظر</button>`;
      document.getElementById("add-rev").onclick = () => openForm("review", null);
      body.innerHTML = table(["نام", "شهر", "امتیاز", "متن", "عملیات"], d.reviews.map((r) => `<tr>
        <td style="font-weight:700">${esc(r.name)}</td><td>${esc(r.city)}</td><td>${F.n(r.rating)} از ۵</td>
        <td style="max-width:340px">${esc(r.text)}</td>
        <td><div class="row-actions"><button class="link-act" data-edit-rev="${esc(r.id)}">ویرایش</button><button class="link-act danger" data-del-rev="${esc(r.id)}">حذف</button></div></td>
      </tr>`).join(""));
      body.querySelectorAll("[data-edit-rev]").forEach((x) => x.onclick = () => openForm("review", d.reviews.find((r) => r.id === x.dataset.editRev)));
      body.querySelectorAll("[data-del-rev]").forEach((x) => x.onclick = () => {
        const r = d.reviews.find((y) => y.id === x.dataset.delRev);
        confirmDelete(`نظر «${r.name}» حذف شود؟`, async () => { await API.adminDeleteReview(state.token, r.id); S.toast("نظر حذف شد"); load(); });
      });
    } else if (state.tab === "messages") {
      body.innerHTML = d.messages.length ? table(["تاریخ", "فرستنده", "موضوع", "متن پیام", "وضعیت"], d.messages.map((m) => `<tr>
        <td>${F.time(m.createdAt)}</td>
        <td>${esc(m.name)}<br><span class="muted" dir="ltr" style="display:inline-block">${F.phone(m.phone)}</span><br><span class="muted">${esc(m.email)}</span></td>
        <td>${esc(m.subject)}</td><td style="max-width:340px">${esc(m.body)}</td>
        <td><span class="pill ${m.status}">${m.status === "new" ? "جدید" : "خوانده‌شده"}</span>
        ${m.status === "new" ? `<br><button class="link-act" data-msg="${esc(m.id)}" style="margin-top:6px">علامت خوانده‌شده</button>` : ""}</td>
      </tr>`).join("")) : empty("پیامی ثبت نشده", "پیام‌های فرم تماس اینجا می‌آید.");
      body.querySelectorAll("[data-msg]").forEach((b) => b.onclick = async () => { await API.adminMarkMessage(state.token, b.dataset.msg); load(); });
    } else if (state.tab === "subs") {
      body.innerHTML = d.subscribers.length ? table(["ایمیل", "تاریخ عضویت"], d.subscribers.map((s) => `<tr><td dir="ltr" style="text-align:right">${esc(s.email)}</td><td>${F.time(s.createdAt)}</td></tr>`).join("")) : empty("عضوی در خبرنامه نیست", "فرم خبرنامه در فوتر سایت.");
    } else if (state.tab === "settings") {
      const s = d.settings;
      bar.innerHTML = `<span class="hint">نام، تماس و نشانی که در هدر، فوتر و صفحه تماس دیده می‌شود</span>`;
      body.innerHTML = `<form class="panel" id="settings-form" style="max-width:760px" novalidate>
        <div class="form-row">
          <div class="field"><label>نام فروشگاه (لاتین)</label><input name="brand" value="${esc(s.brand)}" required></div>
          <div class="field"><label>شعار لاتین</label><input name="tagline" value="${esc(s.tagline)}"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>شعار فارسی</label><input name="taglineFa" value="${esc(s.taglineFa)}"></div>
          <div class="field"><label>ساعات کاری</label><input name="hours" value="${esc(s.hours)}"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>تلفن (ارقام لاتین)</label><input name="phone" value="${esc(s.phone)}" dir="ltr" required></div>
          <div class="field"><label>ایمیل</label><input name="email" value="${esc(s.email)}" dir="ltr"></div>
        </div>
        <div class="field"><label>نشانی دفتر مرکزی</label><textarea name="address" required>${esc(s.address)}</textarea></div>
        <div class="field"><label>توضیح ارسال</label><input name="shippingNote" value="${esc(s.shippingNote)}"></div>
        <button class="btn btn-amber" type="submit">ذخیره تنظیمات</button>
        <button class="btn btn-line" type="button" id="reset-content" style="margin-right:8px">بازگردانی محتوای اولیه</button>
      </form>`;
      document.getElementById("settings-form").onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target), data = Object.fromEntries(fd.entries());
        try { await API.adminSaveSettings(state.token, data); S.toast("تنظیمات ذخیره شد"); load(); }
        catch (err) { S.toast(err.message, false); }
      };
      document.getElementById("reset-content").onclick = () => confirmDelete("همه تغییرات محتوا به حالت اولیه برگردد؟ سفارش‌ها و پیام‌ها پاک نمی‌شوند.", async () => {
        await API.adminResetContent(state.token); S.toast("محتوا به حالت اولیه برگشت"); load();
      }, "بازگردانی");
    }
  }

  /* ---------- forms ---------- */
  const modal = document.getElementById("modal"), modalBody = document.getElementById("modal-body");
  const modalTitle = document.getElementById("modal-title"), modalErr = document.getElementById("modal-err");
  let editing = null;

  function fieldsFor(type) {
    const cats = (state.d.categories || []).map((c) => ({ value: c.slug, label: c.name + (c.group === "popular" ? " (پرفروش)" : "") }));
    if (type === "product") return [
      { k: "name", label: "نام محصول", req: true }, { k: "subtitle", label: "زیرعنوان" },
      { k: "category", label: "دسته‌بندی", type: "select", options: [...new Map(cats.map((c) => [c.value, c])).values()], req: true },
      { k: "price", label: "قیمت (تومان)", type: "number", req: true }, { k: "oldPrice", label: "قیمت قبل از تخفیف", type: "number" },
      { k: "rating", label: "امتیاز (۰ تا ۵)", type: "number", step: "0.1" }, { k: "reviewCount", label: "تعداد نظر", type: "number" },
      { k: "stock", label: "موجودی انبار", type: "number" }, { k: "origin", label: "منطقه تولید" }, { k: "weight", label: "وزن یا اندازه" },
      { k: "description", label: "توضیحات", type: "textarea" }, { k: "tags", label: "برچسب‌ها (با کاما جدا کنید)" },
      { k: "image", label: "تصویر محصول", type: "image", req: true }, { k: "featured", label: "نمایش در محصولات ویژه", type: "check" }
    ];
    if (type === "category") return [
      { k: "name", label: "نام دسته", req: true },
      { k: "group", label: "جای نمایش", type: "select", options: [{ value: "primary", label: "ردیف اصلی صفحه اصلی" }, { value: "popular", label: "ردیف پرفروش‌ها" }] },
      { k: "order", label: "ترتیب", type: "number" }, { k: "image", label: "تصویر دسته", type: "image", req: true }
    ];
    if (type === "branch") return [
      { k: "city", label: "شهر", req: true }, { k: "name", label: "نام شعبه", req: true },
      { k: "address", label: "نشانی", type: "textarea", req: true }, { k: "phone", label: "تلفن", req: true },
      { k: "hours", label: "ساعات کاری" }, { k: "map", label: "پیوند نقشه" }
    ];
    return [
      { k: "name", label: "نام نظر‌دهنده", req: true }, { k: "city", label: "شهر" },
      { k: "rating", label: "امتیاز", type: "select", options: [5, 4, 3, 2, 1].map((n) => ({ value: n, label: F.n(n) + " از ۵" })) },
      { k: "date", label: "تاریخ (مثلاً ۱۴۰۴/۰۹/۱۲)" }, { k: "text", label: "متن نظر", type: "textarea", req: true }
    ];
  }

  function openForm(type, record) {
    editing = { type, record };
    const titles = { product: record ? "ویرایش محصول" : "افزودن محصول", category: record ? "ویرایش دسته" : "افزودن دسته", branch: record ? "ویرایش شعبه" : "افزودن شعبه", review: record ? "ویرایش نظر" : "افزودن نظر" };
    modalTitle.textContent = titles[type];
    modalErr.className = "alert err";
    const images = API.getImages();
    modalBody.innerHTML = fieldsFor(type).map((f) => {
      const val = record ? record[f.k] : f.type === "check" ? false : "";
      if (f.type === "select") return `<div class="field"><label>${f.label}${f.req ? " *" : ""}</label><select name="${f.k}" ${f.req ? "required" : ""}>${f.options.map((o) => `<option value="${esc(o.value)}" ${String(o.value) === String(val) ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select></div>`;
      if (f.type === "textarea") return `<div class="field"><label>${f.label}${f.req ? " *" : ""}</label><textarea name="${f.k}" ${f.req ? "required" : ""}>${esc(val)}</textarea></div>`;
      if (f.type === "check") return `<div class="field"><label class="check"><input type="checkbox" name="${f.k}" ${val ? "checked" : ""}> ${f.label}</label></div>`;
      if (f.type === "image") return `<div class="field"><label>${f.label}${f.req ? " *" : ""}</label>
        <input type="hidden" name="image" value="${esc(val)}">
        <div class="img-pick" data-pick>${images.map((src) => `<img src="${src}" alt="" data-src="${src}" class="${src === val ? "on" : ""}">`).join("")}</div>
        <div class="switch-note">تصویر از کتابخانه سایت انتخاب می‌شود.</div></div>`;
      return `<div class="field"><label>${f.label}${f.req ? " *" : ""}</label><input name="${f.k}" type="${f.type || "text"}" ${f.step ? `step="${f.step}"` : ""} value="${esc(val)}" ${f.req ? "required" : ""}></div>`;
    }).join("");
    modalBody.querySelectorAll("[data-pick] img").forEach((img) => img.onclick = () => {
      modalBody.querySelectorAll("[data-pick] img").forEach((x) => x.classList.remove("on"));
      img.classList.add("on");
      modalBody.querySelector('input[name="image"]').value = img.dataset.src;
    });
    modal.hidden = false;
    const first = modalBody.querySelector("input,select,textarea");
    if (first) first.focus();
  }

  document.getElementById("modal-x").onclick = () => { modal.hidden = true; };
  document.getElementById("modal-cancel").onclick = () => { modal.hidden = true; };
  document.getElementById("modal-form").onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    data.featured = Boolean(e.target.querySelector('[name="featured"]') && e.target.querySelector('[name="featured"]').checked);
    const save = { product: API.adminSaveProduct, category: API.adminSaveCategory, branch: API.adminSaveBranch, review: API.adminSaveReview }[editing.type];
    if (editing.record) {
      if (editing.type === "product") data.slug = editing.record.slug;
      if (editing.type === "category") { data.slug = editing.record.slug; data.group = editing.record.group; }
      if (editing.type === "branch") data.id = editing.record.id;
      if (editing.type === "review") data.id = editing.record.id;
    }
    try {
      await save(state.token, data);
      modal.hidden = true;
      S.toast("تغییرات ذخیره شد");
      load();
    } catch (err) {
      modalErr.textContent = err.message;
      modalErr.className = "alert err";
    }
  };

  /* ---------- delete confirmation ---------- */
  const confirmBox = document.getElementById("confirm");
  let pendingDelete = null;
  function confirmDelete(text, cb, label) {
    document.getElementById("confirm-text").textContent = text;
    document.getElementById("confirm-yes").textContent = label || "حذف";
    pendingDelete = cb;
    confirmBox.hidden = false;
  }
  document.getElementById("confirm-no").onclick = () => { confirmBox.hidden = true; pendingDelete = null; };
  document.getElementById("confirm-yes").onclick = async () => {
    const cb = pendingDelete;
    confirmBox.hidden = true;
    pendingDelete = null;
    if (cb) await cb();
  };

  /* ---------- boot ---------- */
  function start(session) {
    state.token = session.token;
    gate.style.display = "none";
    app.style.display = "block";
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
    } catch (ex) {
      err.textContent = "ایمیل یا رمز مدیر درست نیست.";
      err.className = "alert err";
    }
  });

  document.getElementById("admin-tabs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-t]");
    if (!b) return;
    state.tab = b.dataset.t;
    document.querySelectorAll("#admin-tabs button").forEach((x) => x.classList.toggle("on", x === b));
    load();
  });

  document.getElementById("admin-logout").onclick = () => { API.clearSession(); location.reload(); };
})();
