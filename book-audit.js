// "Book your Finance Ops Audit": details -> Keystone (n8n) -> Stripe Checkout in setup mode (card saved, not charged).
// Free-audit link: book-audit.html?k=<token> skips Stripe (the token is checked by Keystone, not here).
(function () {
  var API = "https://keystoneconsultancy.app.n8n.cloud/webhook/";
  // PAUSED until GREEN LIGHT: true = shows "opens very soon" and never contacts the server.
  var BOOK_PAUSED = true;
  var q = new URLSearchParams(location.search);
  var freeKey = q.get("k") || "";
  var form = document.querySelector("[data-book-form]");
  var msg = document.querySelector("[data-book-msg]");
  if (!form) return;
  if (freeKey) {
    document.querySelector("[data-book-title]").textContent = "Book your free Finance Ops Audit";
    document.querySelector("[data-book-price]").innerHTML = "Your audit is <strong>free</strong>: there is nothing to pay. Fill in your details and we'll email you dates to choose from.";
    document.querySelector("[data-book-submit]").textContent = "Book my free audit";
  }
  if (BOOK_PAUSED) { form.style.display = "none"; document.querySelector("[data-book-paused]").hidden = false; return; }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var data = { name: String(fd.get("name") || "").trim(), business: String(fd.get("business") || "").trim(), email: String(fd.get("email") || "").trim(),
      phone: String(fd.get("phone") || "").trim(), website: String(fd.get("website") || ""), k: freeKey };
    if (!data.name || !data.business || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email) || data.phone.replace(/\D/g, "").length < 10) {
      msg.textContent = "Please add your name, business name, a valid email and a phone number."; msg.classList.add("is-bad"); return;
    }
    var btn = form.querySelector("button[type=submit]"); btn.disabled = true; btn.classList.add("is-busy");
    msg.classList.remove("is-bad"); msg.textContent = freeKey ? "Booking..." : "Taking you to Stripe...";
    // text/plain keeps this a "simple" cross-site request (no CORS preflight).
    fetch(API + (freeKey ? "ks-audit-free" : "ks-audit-book"), { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (r && r.ok && r.url) { location.href = r.url; return; }
        msg.textContent = (r && r.message) || "Something went wrong. Please try again."; msg.classList.add("is-bad"); btn.disabled = false; btn.classList.remove("is-busy");
      })
      .catch(function () { msg.textContent = "We could not reach our server. Please try again."; msg.classList.add("is-bad"); btn.disabled = false; btn.classList.remove("is-busy"); });
  });
})();
