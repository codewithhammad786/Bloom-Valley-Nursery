/* =========================================================
   app.js — shared helpers + subscribe + cart badge update
   ========================================================= */

const BVN = (() => {
  const CART_KEY = "bvn_cart";              // sessionStorage
  const ORDER_KEY = "bvn_order_processed";  // sessionStorage
  const SUB_KEY = "bvn_subscribers";        // localStorage

  function $(sel, root = document) { return root.querySelector(sel); }
  function $all(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

  function safeJsonParse(value, fallback) {
    try { return JSON.parse(value) ?? fallback; }
    catch { return fallback; }
  }

  function isValidEmail(email) {
    // Simple, practical email check for assignments
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
  }

  function getCart() {
    return safeJsonParse(sessionStorage.getItem(CART_KEY), []);
  }

  function setCart(cart) {
    sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  }

  function updateCartBadge() {
    const badge = $("#cartCount");
    if (!badge) return;

    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
    badge.textContent = String(count);
    badge.setAttribute("aria-label", `Cart has ${count} item(s)`);
  }

  function addSubscriber(email) {
    const existing = safeJsonParse(localStorage.getItem(SUB_KEY), []);
    existing.push({ email, time: new Date().toISOString() });
    localStorage.setItem(SUB_KEY, JSON.stringify(existing));
  }

  function initSubscribeForm() {
    const form = $("#subscribeForm");
    if (!form) return;

    const emailInput = $("#subscribeEmail");
    const msg = $("#subscribeMsg");

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const email = String(emailInput.value || "").trim();
      msg.className = "msg";
      msg.textContent = "";

      if (!email) {
        msg.classList.add("bad");
        msg.textContent = "Please enter your email address.";
        emailInput.focus();
        return;
      }
      if (!isValidEmail(email)) {
        msg.classList.add("bad");
        msg.textContent = "Please enter a valid email (example: name@email.com).";
        emailInput.focus();
        return;
      }

      addSubscriber(email);
      msg.classList.add("ok");
      msg.textContent = "Thanks for subscribing! You’ll receive seasonal updates soon.";
      form.reset();
    });
  }

  function init() {
    updateCartBadge();
    initSubscribeForm();
  }

  return {
    CART_KEY,
    ORDER_KEY,
    $,
    $all,
    getCart,
    setCart,
    updateCartBadge,
    isValidEmail,
    init
  };
})();

document.addEventListener("DOMContentLoaded", BVN.init);
