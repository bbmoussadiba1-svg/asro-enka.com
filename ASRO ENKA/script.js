/* ============ DATA ============ */
const WHATSAPP_NUMBER = "221774406620"; // +221 77 440 66 20
const MERCHANT_NUMBER_DISPLAY = "77 440 66 20";

const PRODUCTS = [
  {
    id: "bonnet-ae-001",
    name: "Bonnet Asro Enka",
    price: 2000,
    img: "assets/bonnet-asro-enka.jpg",
    tag: "Bonnet",
    inStock: true
  }
];

/* ============ STATE ============ */
let cart = JSON.parse(sessionStorage.getItem("asroEnkaCart") || "[]");

function saveCart(){
  sessionStorage.setItem("asroEnkaCart", JSON.stringify(cart));
  renderCart();
}

function formatCFA(n){
  return n.toLocaleString("fr-FR") + " CFA";
}

/* ============ RENDER PRODUCTS ============ */
const productGrid = document.getElementById("productGrid");
const shopCount = document.querySelector(".shop-count");

function renderProducts(){
  productGrid.innerHTML = "";
  PRODUCTS.forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      ${!p.inStock ? '<span class="badge">Épuisé</span>' : ""}
      <div class="product-media"><img src="${p.img}" alt="${p.name}"></div>
      <div class="product-info">
        <h3>${p.name.toUpperCase()}</h3>
        <span class="product-price">${formatCFA(p.price)}</span>
        <button class="add-btn" data-id="${p.id}" ${!p.inStock ? "disabled" : ""}>
          ${p.inStock ? "Ajouter au panier" : "Épuisé"}
        </button>
      </div>
    `;
    productGrid.appendChild(card);
  });
  shopCount.textContent = `${PRODUCTS.length} produit${PRODUCTS.length > 1 ? "s" : ""}`;

  document.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      addToCart(btn.dataset.id);
      openCart();
    });
  });
}

/* ============ CART LOGIC ============ */
function addToCart(id){
  const product = PRODUCTS.find(p => p.id === id);
  if(!product) return;
  const existing = cart.find(i => i.id === id);
  if(existing){
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, img: product.img, qty: 1 });
  }
  saveCart();
}

function updateQty(id, delta){
  const item = cart.find(i => i.id === id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0){
    cart = cart.filter(i => i.id !== id);
  }
  saveCart();
}

function removeItem(id){
  cart = cart.filter(i => i.id !== id);
  saveCart();
}

function cartTotal(){
  return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function cartCount(){
  return cart.reduce((sum, i) => sum + i.qty, 0);
}

/* ============ RENDER CART ============ */
const cartItemsEl = document.getElementById("cartItems");
const cartEmptyEl = document.getElementById("cartEmpty");
const cartFooterEl = document.getElementById("cartFooter");
const cartTotalEl = document.getElementById("cartTotal");
const cartCountEl = document.getElementById("cartCount");

function renderCart(){
  cartCountEl.textContent = cartCount();

  if(cart.length === 0){
    cartEmptyEl.style.display = "flex";
    cartItemsEl.style.display = "none";
    cartFooterEl.style.display = "none";
    return;
  }

  cartEmptyEl.style.display = "none";
  cartItemsEl.style.display = "flex";
  cartFooterEl.style.display = "block";

  cartItemsEl.innerHTML = "";
  cart.forEach(item => {
    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <span>${formatCFA(item.price)}</span>
        <div class="qty-control">
          <button data-action="dec" data-id="${item.id}">−</button>
          <span>${item.qty}</span>
          <button data-action="inc" data-id="${item.id}">+</button>
        </div>
        <div class="remove-item" data-id="${item.id}">Retirer</div>
      </div>
    `;
    cartItemsEl.appendChild(li);
  });

  cartTotalEl.textContent = formatCFA(cartTotal());

  cartItemsEl.querySelectorAll('[data-action="inc"]').forEach(b =>
    b.addEventListener("click", () => updateQty(b.dataset.id, 1)));
  cartItemsEl.querySelectorAll('[data-action="dec"]').forEach(b =>
    b.addEventListener("click", () => updateQty(b.dataset.id, -1)));
  cartItemsEl.querySelectorAll(".remove-item").forEach(b =>
    b.addEventListener("click", () => removeItem(b.dataset.id)));
}

/* ============ CART DRAWER OPEN/CLOSE ============ */
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

function openCart(){
  cartDrawer.classList.add("open");
  overlay.classList.add("show");
}
function closeCartFn(){
  cartDrawer.classList.remove("open");
  overlay.classList.remove("show");
}

document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCartFn);
document.getElementById("backToShop").addEventListener("click", closeCartFn);
overlay.addEventListener("click", () => { closeCartFn(); closeMenuFn(); });

/* ============ SIDE MENU ============ */
const sideMenu = document.getElementById("sideMenu");
function openMenu(){ sideMenu.classList.add("open"); overlay.classList.add("show"); }
function closeMenuFn(){ sideMenu.classList.remove("open"); overlay.classList.remove("show"); }
document.getElementById("burgerBtn").addEventListener("click", openMenu);
document.getElementById("closeMenu").addEventListener("click", closeMenuFn);
sideMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenuFn));

/* ============ CHECKOUT MODAL ============ */
const checkoutOverlay = document.getElementById("checkoutOverlay");
const payInstructions = document.getElementById("payInstructions");

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if(cart.length === 0) return;
  checkoutOverlay.classList.add("show");
  updatePayInstructions();
});
document.getElementById("closeCheckout").addEventListener("click", () => {
  checkoutOverlay.classList.remove("show");
});
checkoutOverlay.addEventListener("click", (e) => {
  if(e.target === checkoutOverlay) checkoutOverlay.classList.remove("show");
});

function updatePayInstructions(){
  const method = document.querySelector('input[name="payMethod"]:checked').value;
  let text = "";
  if(method === "wave"){
    text = `Envoie le montant total via Wave au ${MERCHANT_NUMBER_DISPLAY}, puis clique sur "Envoyer la commande" — on confirme ta commande sur WhatsApp.`;
  } else if(method === "orange"){
    text = `Envoie le montant total via Orange Money au ${MERCHANT_NUMBER_DISPLAY}, puis clique sur "Envoyer la commande" — on confirme ta commande sur WhatsApp.`;
  } else {
    text = `Tu paieras en espèces à la réception de ta commande, à la livraison.`;
  }
  payInstructions.textContent = text;
  payInstructions.classList.add("show");
}

document.querySelectorAll('input[name="payMethod"]').forEach(radio =>
  radio.addEventListener("change", updatePayInstructions));

document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const address = document.getElementById("custAddress").value.trim();
  const method = document.querySelector('input[name="payMethod"]:checked').value;
  const methodLabel = { wave: "Wave", orange: "Orange Money", cash: "Paiement à la livraison" }[method];

  let message = `Bonjour Asro Enka Dakar 221, je souhaite passer commande :%0A%0A`;
  cart.forEach(item => {
    message += `• ${item.name} x${item.qty} — ${formatCFA(item.price * item.qty)}%0A`;
  });
  message += `%0ATotal : ${formatCFA(cartTotal())}%0A%0A`;
  message += `Nom : ${name}%0ATéléphone : ${phone}%0AAdresse : ${address}%0AMode de paiement : ${methodLabel}`;

  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
  window.open(waUrl, "_blank");

  checkoutOverlay.classList.remove("show");
});

/* ============ NEWSLETTER (front-end only) ============ */
document.getElementById("newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  e.target.reset();
  alert("Merci ! Tu es inscrit(e) à la newsletter Asro Enka Dakar 221.");
});

/* ============ POLICY LINKS (placeholder) ============ */
["policyLink", "policyLink2"].forEach(id => {
  const el = document.getElementById(id);
  if(el) el.addEventListener("click", (e) => {
    e.preventDefault();
    alert("Politique de confidentialité — Asro Enka Dakar 221 respecte la confidentialité de tes données. Aucune information n'est partagée avec des tiers.");
  });
});

/* ============ INIT ============ */
renderProducts();
renderCart();
