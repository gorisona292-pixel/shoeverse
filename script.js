const products = [
  {id:1,name:"The Sunday Sneaker",category:"Women",type:"Casual",price:118,oldPrice:145,rating:4.9,reviews:128,tag:"BESTSELLER",color:"Cloud / Sand",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=760&q=82"},
  {id:2,name:"The Everyday Runner",category:"Men",type:"Sports",price:132,oldPrice:null,rating:4.8,reviews:96,tag:"JUST IN",color:"Stone / Olive",image:"https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=760&q=82"},
  {id:3,name:"The Easy Slide",category:"Women",type:"Casual",price:89,oldPrice:110,rating:4.9,reviews:74,tag:"−20%",color:"Warm Sand",image:"https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=760&q=82"},
  {id:4,name:"The Court Classic",category:"Men",type:"Casual",price:124,oldPrice:null,rating:4.7,reviews:62,tag:"",color:"Chalk / Ink",image:"https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=760&q=82"},
  {id:5,name:"The Sunday Low",category:"Women",type:"Sports",price:145,oldPrice:null,rating:4.9,reviews:83,tag:"NEW COLOR",color:"Dusty Rose",image:"https://images.unsplash.com/photo-1495555961986-6d4c1b8b7f8e?auto=format&fit=crop&w=760&q=82"},
  {id:6,name:"The Little Explorer",category:"Kids",type:"Sports",price:74,oldPrice:92,rating:4.8,reviews:51,tag:"−20%",color:"Soft Blue",image:"https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=760&q=82"},
  {id:7,name:"The After Hours",category:"Men",type:"Formal",price:168,oldPrice:null,rating:4.9,reviews:42,tag:"",color:"Espresso",image:"https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=760&q=82"},
  {id:8,name:"The City Walker",category:"Women",type:"Casual",price:110,oldPrice:null,rating:4.8,reviews:89,tag:"",color:"Soft White",image:"https://images.unsplash.com/photo-1512374382149-233c42b6a83b?auto=format&fit=crop&w=760&q=82"}
];

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const readStore = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};
let cart = readStore("shoeverse-cart", {});
let wishlist = readStore("shoeverse-wishlist", []);
let activeFilter = "All";
let wishlistOnly = false;
let toastTimer;

const money = value => `$${Number(value).toFixed(2)}`;
const productById = id => products.find(product => product.id === Number(id));
const saveState = () => {
  localStorage.setItem("shoeverse-cart", JSON.stringify(cart));
  localStorage.setItem("shoeverse-wishlist", JSON.stringify(wishlist));
};
const notify = message => {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
};
const cartCount = () => Object.values(cart).reduce((sum, qty) => sum + qty, 0);
const cartTotal = () => Object.entries(cart).reduce((sum, [id, qty]) => {
  const product = productById(id);
  return sum + (product ? product.price * qty : 0);
}, 0);

function renderProducts() {
  const query = $("#search-input").value.trim().toLowerCase();
  const ceiling = Number($("#price-range").value);
  let shown = products.filter(product => {
    const categoryMatches = activeFilter === "All" ||
      (activeFilter === "Sale" ? Boolean(product.oldPrice) :
       activeFilter === "New" ? ["JUST IN","NEW COLOR"].includes(product.tag) :
       activeFilter === "Wishlist" ? wishlist.includes(product.id) :
       product.category === activeFilter || product.type === activeFilter);
    const searchMatches = !query || `${product.name} ${product.category} ${product.type} ${product.color}`.toLowerCase().includes(query);
    return categoryMatches && searchMatches && product.price <= ceiling;
  });
  const sort = $("#sort-select").value;
  if (sort === "price-low") shown.sort((a,b) => a.price-b.price);
  if (sort === "price-high") shown.sort((a,b) => b.price-a.price);
  if (sort === "popular") shown.sort((a,b) => b.reviews-a.reviews);
  $("#results-line").textContent = `${shown.length} ${shown.length === 1 ? "pair" : "pairs"} to fall for`;
  $("#product-heading").innerHTML = wishlistOnly ? "Saved with <em>love.</em>" : activeFilter === "Sale" ? "A little more <em>for less.</em>" : "Favorites, <em>for a reason.</em>";
  $("#product-grid").innerHTML = shown.length ? shown.map((product,index) => `
    <article class="product-card" style="animation-delay:${Math.min(index*35,180)}ms">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name} in ${product.color}" loading="lazy">
        ${product.tag ? `<span class="product-tag ${product.oldPrice ? "sale" : ""}">${product.tag}</span>` : ""}
        <button class="product-wish ${wishlist.includes(product.id) ? "active" : ""}" type="button" data-wish="${product.id}" aria-label="${wishlist.includes(product.id) ? "Remove from" : "Add to"} wishlist">${wishlist.includes(product.id) ? "♥" : "♡"}</button>
        <button class="quick-view" type="button" data-quick="${product.id}">QUICK VIEW</button>
      </div>
      <div class="product-info">
        <p class="product-category">${product.category} · ${product.type}</p>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-rating">★★★★★ <span>${product.rating} (${product.reviews})</span></div>
        <div class="product-buy-row"><span class="product-price">${money(product.price)}${product.oldPrice ? `<del>${money(product.oldPrice)}</del>` : ""}</span><button class="add-button" type="button" data-add="${product.id}" aria-label="Add ${product.name} to bag">+</button></div>
      </div>
    </article>`).join("") : `<div class="empty-results"><h3>No pairs found just yet.</h3><p>Try another search or loosen up your filters.</p><button class="button button-outline" type="button" data-reset-filters>Clear filters</button></div>`;
  $$(".filter-chip").forEach(button => button.classList.toggle("selected", !wishlistOnly && button.dataset.filter === activeFilter));
}

function renderCart() {
  const entries = Object.entries(cart).map(([id,qty]) => ({product:productById(id),qty})).filter(item => item.product);
  const count = cartCount();
  $$(".cart-count").forEach(node => node.textContent = count);
  $("#cart-items").innerHTML = entries.map(({product,qty}) => `
    <div class="cart-row">
      <img src="${product.image}" alt="">
      <div><h3>${product.name}</h3><p>${product.color}</p><div class="quantity-controls"><button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${qty}</span><button type="button" data-quantity="${product.id}" data-change="1" aria-label="Increase quantity">+</button></div></div>
      <div><div class="cart-row-price">${money(product.price*qty)}</div><button class="remove-item" type="button" data-remove="${product.id}">Remove</button></div>
    </div>`).join("");
  $("#cart-empty").classList.toggle("visible", entries.length === 0);
  $("#cart-footer").hidden = entries.length === 0;
  $("#cart-items").hidden = entries.length === 0;
  $("#cart-subtotal").textContent = money(cartTotal());
  const progress = Math.min(cartTotal()/150*100,100);
  $("#shipping-progress").style.width = `${progress}%`;
  $("#shipping-message").textContent = cartTotal() >= 150 ? "Lovely — shipping’s on us!" : `You’re ${money(150-cartTotal())} away from complimentary shipping.`;
}
function updateWishlistCount() {
  $(".wishlist-count").textContent = wishlist.length;
}
function showDrawer() {
  $("#cart-drawer").classList.add("open");
  $("#cart-drawer").setAttribute("aria-hidden","false");
  $("#overlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeDrawer() {
  $("#cart-drawer").classList.remove("open");
  $("#cart-drawer").setAttribute("aria-hidden","true");
  $("#overlay").classList.remove("open");
  document.body.style.overflow = "";
}
function openModal(content) {
  $("#modal-content").innerHTML = content;
  $("#modal-wrap").classList.add("open");
  $("#modal-wrap").setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
  $(".modal-close").focus();
}
function closeModal() {
  $("#modal-wrap").classList.remove("open");
  $("#modal-wrap").setAttribute("aria-hidden","true");
  document.body.style.overflow = "";
}
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveState();
  renderCart();
  notify(`${productById(id).name} added to your bag`);
}
function openQuickView(id) {
  const product = productById(id);
  if (!product) return;
  openModal(`<div class="quick-modal"><img src="${product.image}" alt="${product.name} in ${product.color}"><div><p class="eyebrow">${product.category} · ${product.type}</p><h2 id="modal-title">${product.name}</h2><div class="product-rating">★★★★★ <span>${product.rating} (${product.reviews} reviews)</span></div><p>${product.color}<br>Thoughtfully made for everyday comfort, wherever the day takes you.</p><div class="product-price">${money(product.price)} ${product.oldPrice ? `<del>${money(product.oldPrice)}</del>` : ""}</div><button class="button button-dark" type="button" data-add="${product.id}">Add to bag <span>↗</span></button></div></div>`);
}
function setFilter(filter) {
  activeFilter = filter;
  wishlistOnly = false;
  renderProducts();
  $("#shop").scrollIntoView({behavior:"smooth"});
}
function openAuth(mode="login") {
  const register = mode === "register";
  openModal(`<div class="form-modal"><p class="eyebrow">THE SHOEVERSE CLUB</p><h2 id="modal-title">${register ? "Make yourself at home." : "Welcome back."}</h2><p>${register ? "A little closer to the good stuff." : "Sign in for a smoother step."}</p><form id="auth-form">${register ? '<input name="name" placeholder="Your name" autocomplete="name" required>' : ""}<input name="email" type="email" placeholder="Email address" autocomplete="email" required><input name="password" type="password" placeholder="Password" autocomplete="${register ? "new-password" : "current-password"}" minlength="6" required><button class="button button-dark" type="submit">${register ? "Create my account" : "Sign in"} <span>↗</span></button></form><div class="form-switch">${register ? "Already one of us?" : "New around here?"} <button type="button" data-auth-mode="${register ? "login" : "register"}">${register ? "Sign in" : "Create an account"}</button></div></div>`);
}
function openCheckout() {
  if (!cartCount()) return;
  const items = Object.entries(cart).map(([id,qty]) => {
    const product = productById(id);
    return `<div><span>${product.name} × ${qty}</span><span>${money(product.price*qty)}</span></div>`;
  }).join("");
  const shipping = cartTotal() >= 150 ? 0 : 8;
  openModal(`<div class="checkout-modal"><p class="eyebrow">ALMOST YOURS</p><h2 id="modal-title">A few more details.</h2><p>Easy does it. Your good finds are just a step away.</p><form id="checkout-form"><div class="checkout-grid"><input class="full" name="email" type="email" placeholder="Email address" required><input class="full" name="address" autocomplete="street-address" placeholder="Street address" required><input name="city" autocomplete="address-level2" placeholder="City" required><input name="zip" autocomplete="postal-code" placeholder="ZIP / postal code" required><select class="full" name="payment" required><option value="">Choose a payment method</option><option>Credit or debit card</option><option>PayPal</option><option>Apple Pay</option></select></div><div class="checkout-summary">${items}<div><span>Shipping</span><span>${shipping ? money(shipping) : "Complimentary"}</span></div><div class="total"><span>Total</span><span>${money(cartTotal()+shipping)}</span></div></div><button class="button button-dark" type="submit">Place your order <span>↗</span></button><p>Secure checkout · Your information stays yours.</p></form></div>`);
}

$("#product-grid").addEventListener("click", event => {
  const add = event.target.closest("[data-add]");
  const wish = event.target.closest("[data-wish]");
  const quick = event.target.closest("[data-quick]");
  if (add) addToCart(add.dataset.add);
  if (wish) {
    const id = Number(wish.dataset.wish);
    wishlist = wishlist.includes(id) ? wishlist.filter(item => item !== id) : [...wishlist,id];
    saveState(); updateWishlistCount(); renderProducts();
    notify(wishlist.includes(id) ? "Saved to your wishlist" : "Removed from your wishlist");
  }
  if (quick) openQuickView(quick.dataset.quick);
});
document.addEventListener("click", event => {
  const add = event.target.closest("[data-add]");
  if (add && !$("#product-grid").contains(add)) addToCart(add.dataset.add);
  const filter = event.target.closest("[data-filter]");
  if (filter) setFilter(filter.dataset.filter);
  const categoryLink = event.target.closest("[data-category-link]");
  if (categoryLink) {
    event.preventDefault();
    setFilter(categoryLink.dataset.categoryLink === "All" ? "All" : categoryLink.dataset.categoryLink);
    $("#mobile-nav").classList.remove("open");
  }
  const quantity = event.target.closest("[data-quantity]");
  if (quantity) {
    const id = quantity.dataset.quantity;
    cart[id] = (cart[id] || 0) + Number(quantity.dataset.change);
    if (cart[id] <= 0) delete cart[id];
    saveState(); renderCart();
  }
  const remove = event.target.closest("[data-remove]");
  if (remove) {
    delete cart[remove.dataset.remove]; saveState(); renderCart(); notify("Removed from your bag");
  }
  const authMode = event.target.closest("[data-auth-mode]");
  if (authMode) openAuth(authMode.dataset.authMode);
  if (event.target.closest("[data-close-drawer]")) closeDrawer();
});

$(".cart-toggle").addEventListener("click", showDrawer);
$(".close-button").addEventListener("click", closeDrawer);
$("#overlay").addEventListener("click", closeDrawer);
$("#checkout-button").addEventListener("click", openCheckout);
$("#modal-wrap").addEventListener("click", event => { if (event.target === $("#modal-wrap")) closeModal(); });
$("#modal-wrap").addEventListener("click", event => {
  if (event.target.closest(".modal-close")) closeModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") { closeDrawer(); closeModal(); }
});
$(".theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");
  localStorage.setItem("shoeverse-theme", document.body.classList.contains("dark-theme") ? "dark" : "light");
});
if (localStorage.getItem("shoeverse-theme") === "dark") document.body.classList.add("dark-theme");
$(".account-toggle").addEventListener("click", () => openAuth());
$(".wishlist-toggle").addEventListener("click", () => {
  wishlistOnly = !wishlistOnly;
  activeFilter = wishlistOnly ? "Wishlist" : "All";
  renderProducts();
  $("#shop").scrollIntoView({behavior:"smooth"});
});
$(".search-toggle").addEventListener("click", () => {
  $(".search-bar").classList.toggle("open");
  if ($(".search-bar").classList.contains("open")) $("#search-input").focus();
});
$(".search-close").addEventListener("click", () => {
  $(".search-bar").classList.remove("open");
  $("#search-input").value = "";
  renderProducts();
});
$("#search-input").addEventListener("input", () => {
  wishlistOnly = false;
  renderProducts();
  if ($("#search-input").value) $("#shop").scrollIntoView({behavior:"smooth"});
});
$("#price-range").addEventListener("input", event => {
  $("#price-label").textContent = `$${event.target.value}`;
  renderProducts();
});
$("#sort-select").addEventListener("change", renderProducts);
$(".menu-toggle").addEventListener("click", event => {
  const nav = $(".mobile-nav");
  nav.classList.toggle("open");
  nav.setAttribute("aria-hidden", String(!nav.classList.contains("open")));
  event.currentTarget.setAttribute("aria-expanded", String(nav.classList.contains("open")));
});
$("#newsletter-form").addEventListener("submit", event => {
  event.preventDefault();
  const email = $("#newsletter-email").value.trim();
  if (email) { event.currentTarget.reset(); notify("You’re on the list. Good things are coming."); }
});
$("#modal-content").addEventListener("submit", event => {
  event.preventDefault();
  if (event.target.id === "auth-form") {
    closeModal();
    notify(event.target.elements.name ? "Welcome to the ShoeVerse club!" : "Welcome back. Happy to see you.");
  }
  if (event.target.id === "checkout-form") {
    cart = {};
    saveState(); renderCart(); closeModal(); closeDrawer();
    notify("Order placed — thanks for stepping with us!");
  }
});
$("#product-grid").addEventListener("click", event => {
  if (event.target.closest("[data-reset-filters]")) {
    activeFilter = "All"; wishlistOnly = false;
    $("#search-input").value = ""; $("#price-range").value = 250; $("#price-label").textContent = "$250";
    renderProducts();
  }
});

renderProducts();
renderCart();
updateWishlistCount();
