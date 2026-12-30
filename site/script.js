const form = document.getElementById("lead-form");
const message = document.getElementById("form-message");
const submit = form.querySelector('[type="submit"]');
const fields = form.elements;
const params = new URLSearchParams(location.search);
const tags = ["utm_source", "utm_medium", "utm_campaign"];
const newCampaign = tags.some(key => params.has(key));
window.dataLayer = window.dataLayer || [];

for (const key of tags) {
  let value = params.get(key) || "";
  try {
    if (newCampaign) sessionStorage.setItem(key, value);
    else value = sessionStorage.getItem(key) || "";
  } catch {
    // Без доступа к хранилищу используем метки текущей страницы.
  }
  fields[key].value = value;
}

if (typeof window.ym === "function") {
  window.ym(116346870, "getClientID", id => {
    fields.client_id.value = id || "";
  });
}

const errors = {
  name: "Укажите имя.",
  phone: "Укажите телефон, содержащий не менее 10 цифр.",
};

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  window.dataLayer.push({ event: "form_submit" });
  submit.disabled = true;
  message.textContent = "Отправляем заявку…";
  for (const key of Object.keys(errors)) fields[key].removeAttribute("aria-invalid");

  try {
    const response = await fetch("https://153-51-188-40.sslip.io/webhook/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json();
    if (response.status === 200 && data.ok === true) {
      window.dataLayer.push({ event: "lead_sent" });
      message.textContent = "Заявка принята! Менеджер свяжется с вами в течение часа.";
      for (const key of ["name", "phone", "comment"]) fields[key].value = "";
    } else if (response.status === 400 && Array.isArray(data.errors)) {
      const invalid = Object.keys(errors).filter(key => data.errors.includes(key));
      for (const key of invalid) fields[key].setAttribute("aria-invalid", "true");
      message.textContent = invalid.map(key => errors[key]).join(" ") || "Проверьте данные.";
      if (invalid.length) fields[invalid[0]].focus();
    } else {
      throw new Error("Unexpected intake response");
    }
  } catch {
    message.textContent = "Не удалось подтвердить отправку. Попробуйте позже.";
  } finally {
    submit.disabled = false;
  }
});
