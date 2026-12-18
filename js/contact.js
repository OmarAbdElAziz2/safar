(async function () {
  const API = window.SAFAR_API, S = window.SAFAR, F = S.Fmt;
  const data = await API.getSite();
  S.renderChrome(data);
  document.getElementById("contact-info").innerHTML =
    `تلفن: <span dir="ltr">${F.phone(data.site.phone || data.site.phoneFa)}</span><br>ایمیل: ${data.site.email}<br>ساعات کاری: ${data.site.hours}<br>نشانی دفتر مرکزی: ${data.site.address}`;
  document.getElementById("branches").innerHTML = data.branches.map((b) => `
    <div class="branch">
      <span class="ic">${S.I.pin}</span>
      <div><b>${b.name} — ${b.city}</b>
        <p>${b.address}<br>تلفن: <span dir="ltr">${F.phone(b.phone)}</span><br>${b.hours}</p>
      </div>
    </div>`).join("");

  const form = document.getElementById("contact-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const payload = { name: fd.get("name").trim(), phone: fd.get("phone").trim(), email: (fd.get("email") || "").trim(), subject: fd.get("subject"), body: fd.get("body").trim() };
    const ok = document.getElementById("c-ok"), er = document.getElementById("c-err");
    ok.className = "alert"; er.className = "alert";
    if (payload.name.length < 3 || payload.body.length < 8) { er.textContent = "نام و متن پیام را کامل کنید."; er.className = "alert err"; return; }
    await API.createMessage(payload);
    ok.textContent = "پیام شما ثبت شد. کارشناسان ما در ساعات کاری پاسخ می‌دهند.";
    ok.className = "alert ok";
    form.reset();
  });
})();
