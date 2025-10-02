// ================================
// Amor em Camadas - Loja de Doces
// ================================

(function () {
  // atalhos
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // elementos principais
  const hamburger = $("#hamburger");
  const mobileNav = $("#mobile-nav");
  const productGrid = $("#product-grid");
  const productModal = $("#product-modal");
  const cartModal = $("#cart-modal");
  const cartBtn = $("#cart-btn");
  const cartCount = $("#cart-count");
  const cartItemsEl = $("#cart-items");
  const cartTotalEl = $("#cart-total");
  const modalImage = $("#modal-image");
  const modalName = $("#modal-name");
  const modalDesc = $("#modal-desc");
  const modalPrice = $("#modal-price");
  const modalQty = $("#modal-qty");
  const modalAdd = $("#modal-add");
  const modalClose = $("#modal-close");
  const cartClose = $("#cart-close");

  // estado
  let cart = {};
  let products = {};

  // pega os produtos do HTML
  $$(".card").forEach((card) => {
    const id = card.dataset.id;
    products[id] = {
      id,
      name: card.dataset.name,
      price: parseFloat(card.dataset.price),
      desc: card.dataset.desc,
      image: card.dataset.image,
    };
  });

  // abre/fecha menu mobile
  hamburger.addEventListener("click", () => {
    mobileNav.hidden = !mobileNav.hidden;
  });

  // abrir modal de produto
  productGrid.addEventListener("click", (e) => {
    const view = e.target.closest(".view-btn");
    const addBtn = e.target.closest("[data-add]");
    const card = e.target.closest(".card");

    if (view && card) {
      openProductModal(card.dataset.id);
    } else if (addBtn) {
      addToCart(addBtn.getAttribute("data-add"), 1);
    }
  });

  function openProductModal(id) {
    const p = products[id];
    if (!p) return;
    modalImage.src = p.image;
    modalName.textContent = p.name;
    modalDesc.textContent = p.desc;
    modalPrice.textContent = `R$ ${p.price.toFixed(2)}`;
    modalQty.value = 1;
    productModal.showModal();
  }

  modalClose.addEventListener("click", () => productModal.close());

  modalAdd.addEventListener("click", () => {
    const id = Object.keys(products).find(
      (k) => products[k].name === modalName.textContent
    );
    addToCart(id, Number(modalQty.value));
    productModal.close();
  });

  // carrinho
  cartBtn.addEventListener("click", () => {
    renderCart();
    cartModal.showModal();
  });

  cartClose.addEventListener("click", () => cartModal.close());

  function addToCart(id, qty = 1) {
    if (!products[id]) return;
    cart[id] = (cart[id] || 0) + qty;
    updateCartCount();
    renderCart();

    // animação feedback
    cartBtn.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.1)" }, { transform: "scale(1)" }],
      { duration: 200 }
    );
  }

  function updateCartCount() {
    const count = Object.values(cart).reduce((s, n) => s + n, 0);
    cartCount.textContent = count;
  }

  function renderCart() {
    cartItemsEl.innerHTML = "";
    let total = 0;

    for (const id of Object.keys(cart)) {
      const qty = cart[id];
      const p = products[id];
      if (!p) continue;

      const line = document.createElement("div");
      line.className = "cart-line";
      line.innerHTML = `
        <strong>${p.name}</strong><br>
        R$ ${p.price.toFixed(2)} x ${qty}
        <div>
          <button data-dec="${id}" class="btn small">−</button>
          <button data-inc="${id}" class="btn small">+</button>
          <button data-rem="${id}" class="btn small">Remover</button>
        </div>
      `;
      cartItemsEl.appendChild(line);

      total += p.price * qty;
    }

    cartTotalEl.textContent = total.toFixed(2);

    // botões de ações no carrinho
    cartItemsEl.querySelectorAll("[data-dec]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.dec;
        if (cart[id] > 1) cart[id]--;
        else delete cart[id];
        updateCartCount();
        renderCart();
      })
    );

    cartItemsEl.querySelectorAll("[data-inc]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.inc;
        cart[id]++;
        updateCartCount();
        renderCart();
      })
    );

    cartItemsEl.querySelectorAll("[data-rem]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.rem;
        delete cart[id];
        updateCartCount();
        renderCart();
      })
    );
  }

  // finalizar pedido
  $("#checkout").addEventListener("click", () => {
    if (Object.keys(cart).length === 0) {
      alert("Seu carrinho está vazio.");
      return;
    }

    const items = Object.keys(cart)
      .map(
        (id) =>
          `${products[id].name} x ${cart[id]} = R$ ${(products[id].price * cart[id]).toFixed(2)}`
      )
      .join("%0A");

    const total = Object.keys(cart)
      .reduce((s, id) => s + products[id].price * cart[id], 0)
      .toFixed(2);

      const text = `🍰 Olá, gostaria de fazer um pedido delicioso na Amor em Camadas:%0A%0A${items}%0A%0A💖 Total do pedido: R$ ${total}`;


    // seu número do WhatsApp aqui
    window.open(`https://wa.me/5514996141608?text=${text}`, "_blank");
  });

  // limpar carrinho
  $("#clear-cart").addEventListener("click", () => {
    cart = {};
    updateCartCount();
    renderCart();
  });
})();
