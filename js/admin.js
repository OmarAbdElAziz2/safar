/* SAFAR admin dashboard: orders, messages, subscribers and full CRUD over the content. */
(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const gate = document.getElementById("admin-gate"), app = document.getElementById("admin-app");
  const body = document.getElementById("admin-body"), bar = document.getElementById("admin-bar");
  const labels = { pending: "بانتظار التأكيد", confirmed: "مؤكَّد", shipped: "تم الشحن", delivered: "تم التسليم", canceled: "ملغى" };
  const state = { tab: "orders", token: null, d: null };
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const catName = (slug) => {
    const c = (state.d.categories || []).find((x) => x.slug === slug);
    return c ? c.name : slug;
  };

  async function load() {
    state.d = await API.adminData(state.token);
    document.getElementById("admin-who").textContent = "مدير المتجر · " + new Intl.DateTimeFormat("ar-EG", { dateStyle: "full" }).format(new Date());
    const st = state.d.stats;
    document.getElementById("kpis").innerHTML = `
      <div class="kpi"><span>الطلبات المسجّلة</span><b>${F.n(st.orders)}</b></div>
      <div class="kpi"><span>إجمالي المبيعات</span><b>${F.money(st.revenue)}</b></div>
      <div class="kpi"><span>رسائل غير مقروءة</span><b>${F.n(st.messages)}</b></div>
      <div class="kpi"><span>المنتجات النشطة</span><b>${F.n(st.products)}</b></div>`;
    document.getElementById("admin-note").textContent = API.isLive()
      ? "تقرأ هذه اللوحة البيانات من واجهة API الحيّة وتكتب فيها (Express + MongoDB)."
      : "نسخة تجريبية: كل تعديل في هذه اللوحة يُحفظ في هذا المتصفح ويبقى بعد إغلاق الصفحة. وخادم Express + MongoDB يقدّم المسارات نفسها بالشكل نفسه من البيانات.";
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
      body.innerHTML = d.orders.length ? table(["الرقم", "التاريخ", "المستلم", "القطع", "المبلغ", "الدفع", "الحالة"], d.orders.map((o) => `<tr>
        <td style="font-weight:700;direction:ltr">${esc(o.code)}</td>
        <td>${F.time(o.createdAt)}</td>
        <td>${esc(o.customer.name)}<br><span class="muted" dir="ltr" style="display:inline-block">${F.phone(o.customer.phone)}</span><br><span class="muted">${esc(o.customer.city)}</span></td>
        <td class="mini-items">${o.items.map((i) => esc(i.name) + " × " + F.n(i.qty)).join("<br>")}</td>
        <td style="font-weight:700">${F.money(o.total)}</td>
        <td>${o.payment === "cod" ? "عند الاستلام" : "إلكتروني"}</td>
        <td><select class="status-select" data-order="${esc(o.id || o._id)}">${Object.keys(labels).map((k) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${labels[k]}</option>`).join("")}</select></td>
      </tr>`).join("")) : empty("لا توجد طلبات بعد", "سيظهر هنا أي طلب يكمله زائر من الموقع.");
      body.querySelectorAll("[data-order]").forEach((sel) => sel.onchange = async () => {
        await API.adminSetOrderStatus(state.token, sel.dataset.order, sel.value);
        S.toast("تم تحديث حالة الطلب"); load();
      });
    } else if (state.tab === "products") {
      bar.innerHTML = `<span class="hint">${F.n(d.products.length)} منتجًا</span><button class="btn btn-sm btn-amber" id="add-product">إضافة منتج</button>`;
      document.getElementById("add-product").onclick = () => openForm("product", null);
      body.innerHTML = table(["الصورة", "الاسم", "القسم", "السعر", "المخزون", "المبيعات", "التقييم", "الإجراءات"], d.products.map((p) => `<tr>
        <td>${thumb(p.image)}</td>
        <td style="font-weight:700">${esc(p.name)}<br><span class="muted" style="font-weight:400">${esc(p.subtitle)}</span></td>
        <td>${esc(catName(p.category))}</td>
        <td>${F.money(p.price)}${p.oldPrice ? `<br><span class="muted" style="text-decoration:line-through;font-size:11px">${F.money(p.oldPrice)}</span>` : ""}</td>
        <td>${F.n(p.stock)}</td><td>${F.n(p.sold)}</td><td>${F.n(p.rating)}</td>
        <td><div class="row-actions"><button class="link-act" data-edit-product="${esc(p.slug)}">تعديل</button><button class="link-act danger" data-del-product="${esc(p.slug)}">حذف</button></div></td>
      </tr>`).join(""));
      body.querySelectorAll("[data-edit-product]").forEach((b) => b.onclick = () => openForm("product", d.products.find((p) => p.slug === b.dataset.editProduct)));
      body.querySelectorAll("[data-del-product]").forEach((b) => b.onclick = () => {
        const p = d.products.find((x) => x.slug === b.dataset.delProduct);
        confirmDelete(`هل تحذف منتج «${p.name}»؟`, async () => { await API.adminDeleteProduct(state.token, p.slug); S.toast("تم حذف المنتج"); load(); });
      });
    } else if (state.tab === "categories") {
      bar.innerHTML = `<span class="hint">${F.n(d.categories.length)} قسمًا</span><button class="btn btn-sm btn-amber" id="add-cat">إضافة قسم</button>`;
      document.getElementById("add-cat").onclick = () => openForm("category", null);
      body.innerHTML = table(["الصورة", "الاسم", "مكان العرض", "الترتيب", "الإجراءات"], d.categories.map((c) => `<tr>
        <td>${thumb(c.image)}</td><td style="font-weight:700">${esc(c.name)}</td>
        <td>${c.group === "primary" ? "الصف الرئيسي في الصفحة" : "صف الأكثر مبيعًا"}</td><td>${F.n(c.order)}</td>
        <td><div class="row-actions"><button class="link-act" data-edit-cat="${esc(c.slug)}|${esc(c.group)}">تعديل</button><button class="link-act danger" data-del-cat="${esc(c.slug)}|${esc(c.group)}">حذف</button></div></td>
      </tr>`).join(""));
      body.querySelectorAll("[data-edit-cat]").forEach((b) => b.onclick = () => { const [slug, group] = b.dataset.editCat.split("|"); openForm("category", d.categories.find((c) => c.slug === slug && c.group === group)); });
      body.querySelectorAll("[data-del-cat]").forEach((b) => b.onclick = () => {
        const [slug, group] = b.dataset.delCat.split("|");
        const c = d.categories.find((x) => x.slug === slug && x.group === group);
        confirmDelete(`هل تحذف قسم «${c.name}»؟`, async () => { await API.adminDeleteCategory(state.token, slug, group); S.toast("تم حذف القسم"); load(); });
      });
    } else if (state.tab === "branches") {
      bar.innerHTML = `<span class="hint">${F.n(d.branches.length)} شعبه</span><button class="btn btn-sm btn-amber" id="add-branch">افزودن شعبه</button>`;
      document.getElementById("add-branch").onclick = () => openForm("branch", null);
      body.innerHTML = table(["المدينة", "الفرع", "العنوان", "الهاتف", "الساعات", "الإجراءات"], d.branches.map((b) => `<tr>
        <td style="font-weight:700">${esc(b.city)}</td><td>${esc(b.name)}</td><td style="max-width:280px">${esc(b.address)}</td>
        <td dir="ltr">${F.phone(b.phone)}</td><td>${esc(b.hours)}</td>
        <td><div class="row-actions"><button class="link-act" data-edit-branch="${esc(b.id)}">تعديل</button><button class="link-act danger" data-del-branch="${esc(b.id)}">حذف</button></div></td>
      </tr>`).join(""));
      body.querySelectorAll("[data-edit-branch]").forEach((x) => x.onclick = () => openForm("branch", d.branches.find((b) => b.id === x.dataset.editBranch)));
      body.querySelectorAll("[data-del-branch]").forEach((x) => x.onclick = () => {
        const b = d.branches.find((y) => y.id === x.dataset.delBranch);
        confirmDelete(`هل تحذف فرع «${b.name}»؟`, async () => { await API.adminDeleteBranch(state.token, b.id); S.toast("تم حذف الفرع"); load(); });
      });
    } else if (state.tab === "reviews") {
      bar.innerHTML = `<span class="hint">${F.n(d.reviews.length)} نظر</span><button class="btn btn-sm btn-amber" id="add-rev">افزودن نظر</button>`;
      document.getElementById("add-rev").onclick = () => openForm("review", null);
      body.innerHTML = table(["الاسم", "المدينة", "التقييم", "النص", "الإجراءات"], d.reviews.map((r) => `<tr>
        <td style="font-weight:700">${esc(r.name)}</td><td>${esc(r.city)}</td><td>${F.n(r.rating)} از ۵</td>
        <td style="max-width:340px">${esc(r.text)}</td>
        <td><div class="row-actions"><button class="link-act" data-edit-rev="${esc(r.id)}">تعديل</button><button class="link-act danger" data-del-rev="${esc(r.id)}">حذف</button></div></td>
      </tr>`).join(""));
      body.querySelectorAll("[data-edit-rev]").forEach((x) => x.onclick = () => openForm("review", d.reviews.find((r) => r.id === x.dataset.editRev)));
      body.querySelectorAll("[data-del-rev]").forEach((x) => x.onclick = () => {
        const r = d.reviews.find((y) => y.id === x.dataset.delRev);
        confirmDelete(`هل تحذف رأي «${r.name}»؟`, async () => { await API.adminDeleteReview(state.token, r.id); S.toast("تم حذف الرأي"); load(); });
      });
    } else if (state.tab === "messages") {
      body.innerHTML = d.messages.length ? table(["التاريخ", "المرسل", "الموضوع", "نص الرسالة", "الحالة"], d.messages.map((m) => `<tr>
        <td>${F.time(m.createdAt)}</td>
        <td>${esc(m.name)}<br><span class="muted" dir="ltr" style="display:inline-block">${F.phone(m.phone)}</span><br><span class="muted">${esc(m.email)}</span></td>
        <td>${esc(m.subject)}</td><td style="max-width:340px">${esc(m.body)}</td>
        <td><span class="pill ${m.status}">${m.status === "new" ? "جديد" : "مقروء"}</span>
        ${m.status === "new" ? `<br><button class="link-act" data-msg="${esc(m.id)}" style="margin-top:6px">علامت خوانده‌شده</button>` : ""}</td>
      </tr>`).join("")) : empty("لا توجد رسائل", "ستظهر هنا رسائل نموذج التواصل.");
      body.querySelectorAll("[data-msg]").forEach((b) => b.onclick = async () => { await API.adminMarkMessage(state.token, b.dataset.msg); load(); });
    } else if (state.tab === "subs") {
      body.innerHTML = d.subscribers.length ? table(["البريد الإلكتروني", "تاريخ الاشتراك"], d.subscribers.map((s) => `<tr><td dir="ltr" style="text-align:right">${esc(s.email)}</td><td>${F.time(s.createdAt)}</td></tr>`).join("")) : empty("لا مشتركين في النشرة بعد", "نموذج الاشتراك موجود في تذييل الموقع.");
    } else if (state.tab === "settings") {
      const s = d.settings;
      bar.innerHTML = `<span class="hint">الاسم والهاتف والعنوان كما تظهر في الترويسة والتذييل وصفحة التواصل</span>`;
      body.innerHTML = `<form class="panel" id="settings-form" style="max-width:760px" novalidate>
        <div class="form-row">
          <div class="field"><label>اسم المتجر (لاتيني)</label><input name="brand" value="${esc(s.brand)}" required></div>
          <div class="field"><label>الشعار اللاتيني</label><input name="tagline" value="${esc(s.tagline)}"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>الشعار العربي</label><input name="taglineFa" value="${esc(s.taglineFa)}"></div>
          <div class="field"><label>ساعات العمل</label><input name="hours" value="${esc(s.hours)}"></div>
        </div>
        <div class="form-row">
          <div class="field"><label>الهاتف (أرقام لاتينية)</label><input name="phone" value="${esc(s.phone)}" dir="ltr" required></div>
          <div class="field"><label>البريد الإلكتروني</label><input name="email" value="${esc(s.email)}" dir="ltr"></div>
        </div>
        <div class="field"><label>عنوان الإدارة</label><textarea name="address" required>${esc(s.address)}</textarea></div>
        <div class="field"><label>ملاحظة التوصيل</label><input name="shippingNote" value="${esc(s.shippingNote)}"></div>
        <button class="btn btn-amber" type="submit">حفظ الإعدادات</button>
        <button class="btn btn-line" type="button" id="reset-content" style="margin-right:8px">استعادة المحتوى الأصلي</button>
      </form>`;
      document.getElementById("settings-form").onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target), data = Object.fromEntries(fd.entries());
        try { await API.adminSaveSettings(state.token, data); S.toast("تم حفظ الإعدادات"); load(); }
        catch (err) { S.toast(err.message, false); }
      };
      document.getElementById("reset-content").onclick = () => confirmDelete("هل تريد إعادة كل تعديلات المحتوى إلى الحالة الأصلية؟ لن تُحذف الطلبات والرسائل.", async () => {
        await API.adminResetContent(state.token); S.toast("أُعيد المحتوى إلى الحالة الأصلية"); load();
      }, "استعادة");
    }
  }

  /* ---------- forms ---------- */
  const modal = document.getElementById("modal"), modalBody = document.getElementById("modal-body");
  const modalTitle = document.getElementById("modal-title"), modalErr = document.getElementById("modal-err");
  let editing = null;

  function fieldsFor(type) {
    const cats = (state.d.categories || []).map((c) => ({ value: c.slug, label: c.name + (c.group === "popular" ? " (الأكثر مبيعًا)" : "") }));
    if (type === "product") return [
      { k: "name", label: "اسم المنتج", req: true }, { k: "subtitle", label: "العنوان الفرعي" },
      { k: "category", label: "القسم", type: "select", options: [...new Map(cats.map((c) => [c.value, c])).values()], req: true },
      { k: "price", label: "السعر (تومان)", type: "number", req: true }, { k: "oldPrice", label: "السعر قبل الخصم", type: "number" },
      { k: "rating", label: "التقييم (0 إلى 5)", type: "number", step: "0.1" }, { k: "reviewCount", label: "عدد التقييمات", type: "number" },
      { k: "stock", label: "المخزون", type: "number" }, { k: "origin", label: "منطقة الإنتاج" }, { k: "weight", label: "الوزن أو المقاس" },
      { k: "description", label: "الوصف", type: "textarea" }, { k: "tags", label: "الوسوم (مفصولة بفواصل)" },
      { k: "image", label: "صورة المنتج", type: "image", req: true }, { k: "featured", label: "إظهار في المنتجات المختارة", type: "check" }
    ];
    if (type === "category") return [
      { k: "name", label: "اسم القسم", req: true },
      { k: "group", label: "مكان العرض", type: "select", options: [{ value: "primary", label: "الصف الرئيسي في الصفحة" }, { value: "popular", label: "صف الأكثر مبيعًا" }] },
      { k: "order", label: "الترتيب", type: "number" }, { k: "image", label: "صورة القسم", type: "image", req: true }
    ];
    if (type === "branch") return [
      { k: "city", label: "المدينة", req: true }, { k: "name", label: "اسم الفرع", req: true },
      { k: "address", label: "العنوان", type: "textarea", req: true }, { k: "phone", label: "الهاتف", req: true },
      { k: "hours", label: "ساعات العمل" }, { k: "map", label: "رابط الخريطة" }
    ];
    return [
      { k: "name", label: "اسم صاحب الرأي", req: true }, { k: "city", label: "المدينة" },
      { k: "rating", label: "التقييم", type: "select", options: [5, 4, 3, 2, 1].map((n) => ({ value: n, label: F.n(n) + " من 5" })) },
      { k: "date", label: "التاريخ (مثال 1447/06/12)" }, { k: "text", label: "نص الرأي", type: "textarea", req: true }
    ];
  }

  function openForm(type, record) {
    editing = { type, record };
    const titles = { product: record ? "تعديل منتج" : "إضافة منتج", category: record ? "تعديل قسم" : "إضافة قسم", branch: record ? "تعديل فرع" : "إضافة فرع", review: record ? "تعديل رأي" : "إضافة رأي" };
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
        <div class="switch-note">تُختار الصورة من مكتبة الموقع.</div></div>`;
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
      S.toast("تم حفظ التغييرات");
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
      err.textContent = "بريد المدير أو كلمة المرور غير صحيحة.";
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
