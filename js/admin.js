const productKey="monxty_products";
const categoryKey="monxty_categories";
const orderKey="monxty_orders";
const defaultCategories=["Fashion","Ready-to-Wear","Bags","Shoes","Beauty","Wines","Home","Kitchen","Kids","Gadgets","Pastries"];
let adminProducts=JSON.parse(localStorage.getItem(productKey)||"null")||(typeof products!=="undefined"?products:[]).map((p)=>({...p}));
let categories=JSON.parse(localStorage.getItem(categoryKey)||"null")||defaultCategories;

const $=(id)=>document.getElementById(id);
const money=(n)=>n==null?"Price on request":"₦"+Number(n).toLocaleString("en-NG");
const escapeHtml=(value)=>String(value??"").replace(/[&<>"']/g,(char)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
function saveProducts(){localStorage.setItem(productKey,JSON.stringify(adminProducts));}
function saveCategories(){localStorage.setItem(categoryKey,JSON.stringify(categories));}
function toast(message){$("adminToast").textContent=message;$("adminToast").classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>$("adminToast").classList.remove("show"),2400);}

if(sessionStorage.getItem("monxty_admin")==="true"){showAdmin()}
$("loginForm").addEventListener("submit",(e)=>{e.preventDefault();if($("adminPassword").value==="Monxty2026"){sessionStorage.setItem("monxty_admin","true");showAdmin();toast("Signed in");}else toast("Incorrect demo password");});
$("logoutBtn").addEventListener("click",()=>{sessionStorage.removeItem("monxty_admin");location.reload();});

function showAdmin(){
  $("loginView").hidden=true;$("adminShell").hidden=false;
  populateCategorySelect();
  renderAll();
}
function renderAll(){renderStats();renderRecentOrders();renderProducts();renderOrders();renderCategories();}

document.querySelectorAll(".nav-item").forEach((button)=>button.addEventListener("click",()=>{
  document.querySelectorAll(".nav-item").forEach((b)=>b.classList.remove("active"));
  button.classList.add("active");
  document.querySelectorAll(".admin-view").forEach((v)=>v.hidden=true);
  $(button.dataset.view+"View").hidden=false;
  $("viewTitle").textContent=button.textContent;
}));

function getOrders(){return JSON.parse(localStorage.getItem(orderKey)||"[]");}
function renderStats(){
  const orders=getOrders();
  const sales=orders.filter((o)=>o.status==="Delivered"||o.paymentStatus==="Paid").reduce((sum,o)=>sum+Number(o.total||0),0);
  const cards=[
    ["Total products",adminProducts.length],
    ["Published",adminProducts.filter((p)=>p.published!==false).length],
    ["Total orders",orders.length],
    ["Pending orders",orders.filter((o)=>o.status==="Pending").length],
    ["Low stock",adminProducts.filter((p)=>p.stock>0&&p.stock<=5).length],
    ["Completed",orders.filter((o)=>o.status==="Delivered").length],
    ["Cancelled",orders.filter((o)=>o.status==="Cancelled").length],
    ["Confirmed sales",money(sales)]
  ];
  $("stats").innerHTML=cards.map(([label,value])=>`<article class="stat"><small>${label}</small><strong>${value}</strong></article>`).join("");
}
function renderRecentOrders(){
  const orders=getOrders().slice(0,5);
  $("recentOrders").innerHTML=orders.length?table(["Reference","Customer","Total","Status"],orders.map((o)=>[escapeHtml(o.id),escapeHtml(o.name),money(o.total),`<span class="status">${escapeHtml(o.status)}</span>`])):'<p style="padding:18px;color:#706b62">No customer orders yet. Submitted orders will appear here.</p>';
}

function table(headers,rows){
  return `<div class="table-wrap"><table><thead><tr>${headers.map((h)=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((row)=>`<tr>${row.map((cell)=>`<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function renderProducts(){
  const q=$("productSearch").value.trim().toLowerCase();
  const rows=adminProducts.filter((p)=>(p.name+" "+p.category).toLowerCase().includes(q)).map((p)=>[
    escapeHtml(p.name),escapeHtml(p.category),money(p.price),String(p.stock||0),p.published===false?"Unpublished":"Published",
    `<div class="table-actions"><button onclick="editProduct('${escapeHtml(p.id)}')">Edit</button><button onclick="duplicateProduct('${escapeHtml(p.id)}')">Duplicate</button><button class="danger" onclick="deleteProduct('${escapeHtml(p.id)}')">Delete</button></div>`
  ]);
  $("productTable").innerHTML=rows.length?table(["Product","Category","Price","Stock","Visibility","Actions"],rows):'<p style="padding:18px;color:#706b62">No products found.</p>';
}
$("productSearch").addEventListener("input",renderProducts);

function populateCategorySelect(){
  $("productCategory").innerHTML=categories.map((c)=>`<option>${escapeHtml(c)}</option>`).join("");
}
$("addProductBtn").addEventListener("click",()=>openProductForm());
function openProductForm(product){
  $("productForm").reset();$("productId").value="";
  populateCategorySelect();
  $("productFormTitle").textContent=product?"Edit product":"Add product";
  if(product){
    $("productId").value=product.id;$("productName").value=product.name;$("productCategory").value=product.category;$("productDescription").value=product.description||"";$("productPrice").value=product.price??"";$("productPreviousPrice").value=product.previousPrice??"";$("productSku").value=product.sku||"";$("productStock").value=product.stock||0;$("productImage").value=product.image||"";$("productPublished").checked=product.published!==false;$("productFeatured").checked=!!product.featured;$("productBestSeller").checked=!!product.bestSeller;$("productNewArrival").checked=!!product.newArrival;$("productSoldOut").checked=!!product.soldOut;
  }else{$("productPublished").checked=true;}
  $("productModal").hidden=false;
}
window.editProduct=(id)=>openProductForm(adminProducts.find((p)=>p.id===id));
window.duplicateProduct=(id)=>{const source=adminProducts.find((p)=>p.id===id);if(!source)return;const copy={...source,id:source.id+"-"+Date.now(),name:source.name+" (Copy)"};adminProducts.unshift(copy);saveProducts();renderAll();toast("Product duplicated");};
window.deleteProduct=(id)=>{if(!confirm("Delete this product?"))return;adminProducts=adminProducts.filter((p)=>p.id!==id);saveProducts();renderAll();toast("Product deleted");};

$("productForm").addEventListener("submit",(e)=>{
  e.preventDefault();
  const id=$("productId").value;
  const data={id:id||"product-"+Date.now(),name:$("productName").value.trim(),category:$("productCategory").value,description:$("productDescription").value.trim(),price:$("productPrice").value===""?null:Number($("productPrice").value),previousPrice:$("productPreviousPrice").value===""?null:Number($("productPreviousPrice").value),sku:$("productSku").value.trim(),stock:Number($("productStock").value||0),image:$("productImage").value.trim(),published:$("productPublished").checked,featured:$("productFeatured").checked,bestSeller:$("productBestSeller").checked,newArrival:$("productNewArrival").checked,soldOut:$("productSoldOut").checked,icon:"🛍️",createdAt:new Date().toISOString().slice(0,10)};
  if(id){const index=adminProducts.findIndex((p)=>p.id===id);adminProducts[index]={...adminProducts[index],...data};}else adminProducts.unshift(data);
  saveProducts();$("productModal").hidden=true;renderAll();toast(id?"Product updated":"Product added");
});
document.querySelectorAll("[data-close]").forEach((b)=>b.addEventListener("click",()=>{$("productModal").hidden=true}));

function renderOrders(){
  const q=$("orderSearch").value.trim().toLowerCase();
  const status=$("orderStatusFilter").value;
  const orders=getOrders().filter((o)=>(o.id+" "+o.name+" "+o.phone).toLowerCase().includes(q)&&(status==="All"||o.status===status));
  const rows=orders.map((o)=>[escapeHtml(o.id),escapeHtml(o.name),escapeHtml(o.phone),money(o.total),`<span class="status">${escapeHtml(o.status)}</span>`,`<div class="table-actions"><button onclick="viewOrder('${escapeHtml(o.id)}')">View</button></div>`]);
  $("orderTable").innerHTML=rows.length?table(["Reference","Customer","Phone","Total","Status","Actions"],rows):'<p style="padding:18px;color:#706b62">No matching orders.</p>';
}
$("orderSearch").addEventListener("input",renderOrders);$("orderStatusFilter").addEventListener("change",renderOrders);
window.viewOrder=(id)=>{
  const order=getOrders().find((o)=>o.id===id);if(!order)return;
  $("orderDetails").innerHTML=`<div class="order-details-grid"><div><p><b>Customer</b><br>${escapeHtml(order.name)}<br>${escapeHtml(order.phone)}<br>${escapeHtml(order.email||"No email")}</p><p><b>Delivery</b><br>${escapeHtml(order.address)}, ${escapeHtml(order.city)}, ${escapeHtml(order.state)}</p></div><div><p><b>Items</b><br>${order.items.map((p)=>`${escapeHtml(p.name)} × ${p.qty} — ${p.price==null?"Confirm":money(p.price*p.qty)}`).join("<br>")}</p><p><b>Total:</b> ${money(order.total)}<br><b>Note:</b> ${escapeHtml(order.note||"None")}</p></div></div><div class="order-control"><label>Order status<select id="orderStatus"><option>Pending</option><option>Confirmed</option><option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select></label><label>Payment status<select id="paymentStatus"><option>Unpaid</option><option>Payment pending verification</option><option>Paid</option><option>Refunded</option></select></label></div><div class="modal-actions"><button type="button" class="secondary" data-close-order>CANCEL</button><button type="button" onclick="updateOrder('${escapeHtml(id)}')">SAVE STATUS</button></div>`;
  $("orderStatus").value=order.status;$("paymentStatus").value=order.paymentStatus||"Unpaid";
  $("orderModal").hidden=false;
  document.querySelector("[data-close-order]").addEventListener("click",()=>{$("orderModal").hidden=true});
};
window.updateOrder=(id)=>{
  const orders=getOrders();const index=orders.findIndex((o)=>o.id===id);if(index<0)return;
  const oldStatus=orders[index].status;orders[index].status=$("orderStatus").value;orders[index].paymentStatus=$("paymentStatus").value;
  if(oldStatus!=="Confirmed"&&orders[index].status==="Confirmed"){for(const item of orders[index].items){const product=adminProducts.find((p)=>p.id===item.id);if(product&&product.stock>0){product.stock=Math.max(0,product.stock-item.qty)}}saveProducts();}
  localStorage.setItem(orderKey,JSON.stringify(orders));$("orderModal").hidden=true;renderAll();toast("Order updated");
};

function renderCategories(){
  const rows=categories.map((c,i)=>[escapeHtml(c),`<div class="table-actions"><button onclick="deleteCategory(${i})" class="danger">Delete</button></div>`]);
  $("categoryTable").innerHTML=rows.length?table(["Category","Actions"],rows):'<p style="padding:18px;color:#706b62">No categories.</p>';
}
$("addCategoryBtn").addEventListener("click",()=>{const name=$("categoryName").value.trim();if(!name)return toast("Enter a category name");if(categories.includes(name))return toast("Category already exists");categories.push(name);$("categoryName").value="";saveCategories();populateCategorySelect();renderCategories();toast("Category added");});
window.deleteCategory=(index)=>{if(!confirm("Delete this category?"))return;categories.splice(index,1);saveCategories();populateCategorySelect();renderCategories();toast("Category deleted");};
