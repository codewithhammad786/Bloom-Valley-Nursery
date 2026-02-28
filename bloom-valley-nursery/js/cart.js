/* =========================================================
   cart.js — cart feature using sessionStorage
   Required: add, view, clear, process order, alerts
   ========================================================= */

(function () {
  const { $, $all, getCart, setCart, updateCartBadge, ORDER_KEY } = BVN;

  function money(n) { return `£${Number(n).toFixed(2)}`; }

  function addToCart(product) {
    const cart = getCart();
    const existing = cart.find(i => i.id === product.id);

    if (existing) existing.qty += 1;
    else cart.push({ ...product, qty: 1 });

    setCart(cart);
    alert(`Added to cart: ${product.name}`);
  }

  function removeOne(id) {
    const cart = getCart();
    const idx = cart.findIndex(i => i.id === id);
    if (idx === -1) return;

    cart[idx].qty -= 1;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    setCart(cart);
  }

  // --- Modal UI ---
  function openCartModal() {
    const modal = $("#cartModal");
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    renderCart();
  }

  function closeCartModal() {
    const modal = $("#cartModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  function renderCart() {
    const list = $("#cartList");
    const totalEl = $("#cartTotal");
    const status = $("#cartStatus");
    if (!list || !totalEl || !status) return;

    const cart = getCart();
    const processed = sessionStorage.getItem(ORDER_KEY) === "yes";

    list.innerHTML = "";
    status.className = "msg";
    status.textContent = "";

    if (cart.length === 0) {
      list.innerHTML = `<div class="msg bad">Your cart is empty.</div>`;
      totalEl.textContent = money(0);
      return;
    }

    const total = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    totalEl.textContent = money(total);

    cart.forEach(item => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div>
          <strong>${item.name}</strong>
          <small>${money(item.price)} × ${item.qty}</small>
        </div>
        <div style="display:flex; gap:.5rem; align-items:center;">
          <button class="btn btn-ghost" data-dec="${item.id}" type="button" aria-label="Remove one ${item.name}">−</button>
          <span class="pill" aria-label="Quantity">${item.qty}</span>
        </div>
      `;
      list.appendChild(row);
    });

    if (processed) {
      status.classList.add("ok");
      status.textContent = "Order already processed for this session.";
    }
  }

  function clearCart() {
    if (!confirm("Clear Cart: Are you sure you want to remove all items?")) return;
    setCart([]);
    sessionStorage.removeItem(ORDER_KEY);
    alert("Cart cleared.");
    renderCart();
    updateCartBadge();
  }

  function processOrder() {
    const cart = getCart();
    if (cart.length === 0) {
      alert("Your cart is empty. Add items before processing an order.");
      return;
    }

    const already = sessionStorage.getItem(ORDER_KEY) === "yes";
    if (already) {
      alert("Order already processed for this session.");
      return;
    }

    sessionStorage.setItem(ORDER_KEY, "yes");
    alert("Order processed successfully! (Demo message for Touchstone)");
    renderCart();
  }

  // Attach handlers
  document.addEventListener("DOMContentLoaded", () => {
    const openBtn = $("#openCartBtn");
    const closeBtn = $("#closeCartBtn");
    const modal = $("#cartModal");

    if (openBtn) openBtn.addEventListener("click", openCartModal);
    if (closeBtn) closeBtn.addEventListener("click", closeCartModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeCartModal();
      });
    }

    const clearBtn = $("#clearCartBtn");
    const processBtn = $("#processOrderBtn");
    if (clearBtn) clearBtn.addEventListener("click", clearCart);
    if (processBtn) processBtn.addEventListener("click", processOrder);

    // Delegated minus button
    document.body.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-dec]");
      if (!btn) return;
      removeOne(btn.getAttribute("data-dec"));
      renderCart();
    });

    // Add-to-cart buttons on Gallery
    $all("[data-add]").forEach(btn => {
      btn.addEventListener("click", () => {
        const product = {
          id: btn.getAttribute("data-id"),
          name: btn.getAttribute("data-name"),
          price: Number(btn.getAttribute("data-price"))
        };
        addToCart(product);
      });
    });
  });
})();
