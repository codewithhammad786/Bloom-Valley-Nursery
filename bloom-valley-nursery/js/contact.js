/* =========================================================
   contact.js — Contact Us feature using localStorage
   ========================================================= */

(function () {
  const KEY = "bvn_contact_submissions";

  function safeJsonParse(v, fb) { try { return JSON.parse(v) ?? fb; } catch { return fb; } }

  function saveSubmission(data) {
    const all = safeJsonParse(localStorage.getItem(KEY), []);
    all.push(data);
    localStorage.setItem(KEY, JSON.stringify(all));
  }

  function isNotEmpty(str) { return String(str || "").trim().length > 0; }

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#contactForm");
    if (!form) return;

    const msg = document.querySelector("#contactMsg");
    const name = document.querySelector("#cName");
    const email = document.querySelector("#cEmail");
    const phone = document.querySelector("#cPhone");
    const topic = document.querySelector("#cTopic");
    const details = document.querySelector("#cDetails");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      msg.className = "msg";
      msg.textContent = "";

      const payload = {
        name: name.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        topic: topic.value,
        details: details.value.trim(),
        time: new Date().toISOString()
      };

      // Validation
      if (!isNotEmpty(payload.name)) {
        msg.classList.add("bad");
        msg.textContent = "Please enter your name.";
        name.focus();
        return;
      }
      if (!isNotEmpty(payload.email) || !BVN.isValidEmail(payload.email)) {
        msg.classList.add("bad");
        msg.textContent = "Please enter a valid email address.";
        email.focus();
        return;
      }
      if (!isNotEmpty(payload.topic)) {
        msg.classList.add("bad");
        msg.textContent = "Please select a topic.";
        topic.focus();
        return;
      }
      if (!isNotEmpty(payload.details) || payload.details.length < 10) {
        msg.classList.add("bad");
        msg.textContent = "Please add more details (at least 10 characters).";
        details.focus();
        return;
      }

      saveSubmission(payload);
      msg.classList.add("ok");
      msg.textContent = "Message sent! We’ll reply within 1–2 business days (demo).";
      form.reset();
    });
  });
})();
