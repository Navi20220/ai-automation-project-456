const form = document.getElementById("lead-form");
window.dataLayer = window.dataLayer || [];

form.addEventListener("submit", (event) => {
  event.preventDefault();
  window.dataLayer.push({ event: "form_submit" });
});
