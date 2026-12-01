let cart = JSON.parse(localStorage.getItem("monxty_cart") || "[]");
let currentOrder = null;
let visibleCount = 8;
const storeProductsKey = "monxty_products";
const storeProducts = JSON.parse(localStorage.getItem(storeProductsKey) || "null");
let catalog = (storeProducts || (typeof products !== "undefined" ? products : [])).filter((p) => p.published !== false);

const money = (n) => n == null ? "Price on request" : "₦" + Number(n).toLocaleString("en-NG");
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[char]));

function filteredProducts() {
  const q = document.getElementById("search").value.trim().toLowerCase();
  const headerQ = document.getElementById("headerSearch").value.trim().toLowerCase();
  const cat = document.getElementById("categoryFilter").value;
  const price = document.getElementById("priceFilter").value;
  const sort = document.getElementById("sortFilter").value;
  const query = q || headerQ;
  const shown = catalog.map((p, i) => ({ ...p, index: i })).filter((p) =>
    (cat === "All" || p.category === cat) &&
    (!query || (p.name + " " + p.category + " " + (p.description || "")).toLowerCase().includes(query)) &&
    (price === "All" || (price === "Known" ? p.price != null : p.price == null))
  );
  if (sort === "Low") shown.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  if (sort === "High") shown.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  if (sort === "Name") shown.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "Newest") shown.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  return shown;
}

function renderProducts() {
  const shown = filteredProducts();
  const visible = shown.slice(0, visibleCount);
  document.getElementById("products").innerHTML = visible.length ? visible.map((p) =>
    `<article class="product"><button class="pic${p.image ? " has-img" : ""} product-open" onclick="openProductModal('${escapeHtml(p.id)}')" aria-label="View ${escapeHtml(p.name)}">${p.image ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">` : `<div><span>${escapeHtml(p.icon || "🛍️")}</span>${escapeHtml(p.category)}</div>`}</button><div class="info"><small>${escapeHtml(p.category)}</small><h3><button class="product-name" onclick="openProductModal('${escapeHtml(p.id)}')">${escapeHtml(p.name)}</button></h3>${p.previousPrice ? `<span class="old-price">${money(p.previousPrice)}</span>` : ""}<div class="price">${money(p.price)}</div>${p.soldOut ? '<p class="stock sold">SOLD OUT</p>' : p.stock === 0 ? '<p class="stock">Availability confirmed on WhatsApp</p>' : `<p class="stock in-stock">${p.stock} available</p>`}<button class="add" ${p.soldOut ? "disabled" : ""} onclick="addToCart('${escapeHtml(p.id)}')">${p.soldOut ? "SOLD OUT" : "ADD TO CART"}</button></div></article>`
  ).join("") : '<div class="empty">No matching products. Try another search or category.</div>';
  const wrap = document.getElementById("loadMoreWrap");
  wrap.innerHTML = shown.length > visibleCount ? '<button class="copy load-more" onclick="loadMore()">LOAD MORE</button>' : "";
}

function loadMore() { visibleCount += 8; renderProducts(); }
function filterCategory(cat) {
  document.getElementById("categoryFilter").value = cat;
  visibleCount = 8;
  renderProducts();
  document.getElementById("shop").scrollIntoView({ behavior:"smooth" });
}

function addToCart(id) {
  const p = catalog.find((x) => x.id === id);
  if (!p || p.soldOut) return showToast("This item is currently sold out.");
  const found = cart.find((x) => x.id === id);
  if (p.stock > 0 && found && found.qty >= p.stock) return showToast("The available stock limit has been reached.");
  if (found) found.qty++;
  else cart.push({ ...p, qty:1 });
  saveCart();
  burst();
  showToast(`${p.name} added to cart`);
  document.getElementById("cartPanel").classList.add("open");
}
function changeQty(id, delta) {
  const item = cart.find((x) => x.id === id);
  if (!item) return;
  const product = catalog.find((x) => x.id === id);
  if (delta > 0 && product?.stock > 0 && item.qty >= product.stock) return showToast("The available stock limit has been reached.");
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((x) => x.id !== id);
  saveCart();
}
function removeItem(id) { cart = cart.filter((x) => x.id !== id); saveCart(); }
function saveCart() { localStorage.setItem("monxty_cart", JSON.stringify(cart)); renderCart(); }

function renderCart() {
  const count = cart.reduce((s,p) => s+p.qty,0);
  const total = cart.reduce((s,p) => s+(p.price || 0)*p.qty,0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = cart.some((p) => p.price == null) ? "To be confirmed" : money(total);
  document.getElementById("cartItems").innerHTML = cart.length ? cart.map((p) =>
    `<div class="cart-line"><div><b>${escapeHtml(p.name)}</b><div class="muted">${p.price == null ? "Price to be confirmed" : money(p.price)+" each"}</div><div class="qty"><button onclick="changeQty('${escapeHtml(p.id)}',-1)" aria-label="Decrease quantity">−</button><b>${p.qty}</b><button onclick="changeQty('${escapeHtml(p.id)}',1)" aria-label="Increase quantity">+</button></div></div><div style="text-align:right"><b>${p.price == null ? "" : money(p.price*p.qty)}</b><br><button class="remove" onclick="removeItem('${escapeHtml(p.id)}')">Remove</button></div></div>`
  ).join("") : "Your cart is empty.";
}
function toggleCart() { document.getElementById("cartPanel").classList.toggle("open"); }
function openCheckout() {
  if (!cart.length) return showToast("Your cart is empty. Add a product first.");
  document.getElementById("cartPanel").classList.remove("open");
  document.getElementById("checkoutFormWrap").style.display = "block";
  document.getElementById("orderSuccess").classList.remove("show");
  document.getElementById("checkoutModal").classList.add("open");
}
function closeCheckout() { document.getElementById("checkoutModal").classList.remove("open"); }
function closeProductModal() { document.getElementById("productModal").classList.remove("open"); }

function openProductModal(id) {
  const p = catalog.find((x) => x.id === id);
  if (!p) return;
  document.getElementById("productModalContent").innerHTML =
    `<div class="product-detail"><div class="product-detail-media">${p.image ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">` : `<span>${escapeHtml(p.icon || "🛍️")}</span>`}</div><div class="product-detail-info"><small>${escapeHtml(p.category)}</small><h2 id="productModalTitle">${escapeHtml(p.name)}</h2>${p.previousPrice ? `<span class="old-price">${money(p.previousPrice)}</span>` : ""}<div class="price">${money(p.price)}</div><p>${escapeHtml(p.description || "Contact MONXTY ENTERPRISES for product information.")}</p><div class="detail-actions"><button class="btn" ${p.soldOut ? "disabled" : ""} onclick="addToCart('${escapeHtml(p.id)}')">${p.soldOut ? "SOLD OUT" : "ADD TO CART"}</button><a class="copy" href="https://wa.me/2348023883744?text=${encodeURIComponent("Hello MONXTY, please tell me about " + p.name)}" target="_blank" rel="noopener">ASK ON WHATSAPP</a></div><div class="delivery-note"><b>Delivery information</b><p>Availability, delivery options and delivery fees are confirmed with you before payment.</p></div></div></div>`;
  document.getElementById("productModal").classList.add("open");
}

function submitOrder(e) {
  e.preventDefault();
  if (!cart.length) return showToast("Your cart is empty.");
  if (cart.some((p) => p.category === "Wines") && !document.getElementById("adultConfirm").checked) return showToast("Please confirm that you meet the legal age requirement.");
  const form = new FormData(e.target);
  const total = cart.reduce((s,p) => s+(p.price || 0)*p.qty,0);
  const id = "MX"+Date.now().toString().slice(-8);
  currentOrder = { id, name:form.get("name"), phone:form.get("phone"), email:form.get("email"), address:form.get("address"), city:form.get("city"), state:form.get("state"), note:form.get("note"), items:cart.map((p)=>({...p})), total };
  const orders = JSON.parse(localStorage.getItem("monxty_orders") || "[]");
  orders.unshift({ ...currentOrder, status:"Pending", paymentStatus:"Unpaid", createdAt:new Date().toISOString() });
  localStorage.setItem("monxty_orders", JSON.stringify(orders));
  document.getElementById("payAmount").textContent = cart.some((p)=>p.price==null) ? "To be confirmed on WhatsApp" : money(total);
  document.getElementById("orderRef").textContent = "Order reference: "+id+" — Please include this reference when contacting us.";
  document.getElementById("checkoutFormWrap").style.display = "none";
  document.getElementById("orderSuccess").classList.add("show");
}

function copyAccount() {
  const acct = "9552985012";
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(acct).then(()=>showToast("OPay account number copied."));
  else showToast("OPay account number: "+acct);
}
function sendOrderWhatsApp() {
  if (!currentOrder) return;
  const o=currentOrder;
  const msg=`Hello MONXTY ENTERPRISES, I have placed an order.\nOrder reference: ${o.id}\nName: ${o.name}\nPhone: ${o.phone}\nEmail: ${o.email||"Not provided"}\nDelivery address: ${o.address}, ${o.city}, ${o.state}\n\nItems:\n${o.items.map((p)=>`${p.name} x${p.qty}${p.price==null?"":" — "+money(p.price*p.qty)}`).join("\n")}\nProduct subtotal: ${o.items.some((p)=>p.price==null)?"Please confirm":money(o.total)}\nDelivery fee: Please confirm.\nOrder note: ${o.note||"None"}\n\nI will send my payment receipt after transfer only after you confirm availability and delivery fee.`;
  window.open("https://wa.me/2348023883744?text="+encodeURIComponent(msg), "_blank", "noopener");
}

function showToast(message) {
  const toast=document.getElementById("toast");
  toast.textContent=message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer=setTimeout(()=>toast.classList.remove("show"),2600);
}
function burst() {
  const b=document.querySelector(".header-cart");
  b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
}

document.getElementById("headerSearch").addEventListener("input", () => { document.getElementById("search").value=document.getElementById("headerSearch").value; visibleCount=8; renderProducts(); document.getElementById("shop").scrollIntoView({behavior:"smooth"}); });
document.getElementById("newsletterForm").addEventListener("submit",(e)=>{ e.preventDefault(); showToast("Thank you. You are subscribed."); e.target.reset(); });

const T=["From fashion finds and bags to beauty, home essentials, kitchen picks and more — discover little things that make everyday life feel special.","Treat yourself today ✨","Fashion, beauty & home, all sorted.","Your next favourite thing is here."];
let ti=0;
setInterval(()=>{ const t=document.getElementById("tl"); t.style.opacity=0; setTimeout(()=>{ti=(ti+1)%T.length;t.textContent=T[ti];t.style.opacity=1},400)},4500);

if ("IntersectionObserver" in window) {
  const io=new IntersectionObserver((entries)=>entries.forEach((e)=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll(".heading,.categories,.features,.aboutgrid,.notice,.promo-grid").forEach((el)=>{el.classList.add("rv");io.observe(el)});
}
document.getElementById("year").textContent=new Date().getFullYear();
const dynamicCategories=JSON.parse(localStorage.getItem("monxty_categories")||"null");
if(dynamicCategories){
  document.getElementById("categoryFilter").innerHTML='<option value="All">All categories</option>'+dynamicCategories.map((c)=>`<option>${escapeHtml(c)}</option>`).join("");
}
renderProducts();
renderCart();
