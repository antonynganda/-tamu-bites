// Tamu Bites frontend interactions. Data is demo-only and saved in this browser.
const menuItems = [
  {id:1,name:"Herb Grilled Chicken",category:"Mains",price:1250,tag:"HOUSE FAVOURITE",description:"Juicy grilled chicken, garden herbs and a creamy seasonal side.",image:"https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=800&q=85"},
  {id:2,name:"Creamy Tuscan Pasta",category:"Mains",price:980,tag:"CHEF'S PICK",description:"Silky cream sauce, parmesan, herbs and sun-dried tomato.",image:"https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=85"},
  {id:3,name:"Beef Steak & Greens",category:"Mains",price:1850,tag:"SIGNATURE",description:"Tender steak with seasonal greens and roasted potatoes.",image:"https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=800&q=85"},
  {id:4,name:"Golden Crispy Bites",category:"Small Plates",price:650,tag:"TO SHARE",description:"Golden, crunchy bites with our house dipping sauce.",image:"https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=85"},
  {id:5,name:"Garden Fresh Salad",category:"Small Plates",price:720,tag:"FRESH PICK",description:"Crisp greens, avocado, cherry tomato and citrus dressing.",image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=85"},
  {id:6,name:"Chocolate Indulgence",category:"Desserts",price:550,tag:"SWEET FINISH",description:"Rich chocolate dessert with a smooth, velvety centre.",image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=85"},
  {id:7,name:"Berry Cheesecake",category:"Desserts",price:600,tag:"GUEST FAVOURITE",description:"Creamy cheesecake topped with a bright berry compote.",image:"https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=85"},
  {id:8,name:"Fresh Passion Cooler",category:"Drinks",price:350,tag:"REFRESHING",description:"A refreshing passion fruit cooler, made to order.",image:"https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=85"}
];
// Replace the last demo image with a valid image URL.
menuItems[7].image = "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=85";

let cart = JSON.parse(localStorage.getItem("tamuCart") || "[]");
let activeCategory = "All";
const foodGrid = document.getElementById("foodGrid");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const toast = document.getElementById("toast");
let toastTimer;

const money = amount => "KSh " + amount.toLocaleString("en-KE");
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function renderMenu() {
  const visible = menuItems.filter(item => activeCategory === "All" || item.category === activeCategory);
  foodGrid.innerHTML = visible.map(item => `
    <article class="food-card">
      <div class="food-image"><img src="${item.image}" alt="${item.name}" loading="lazy"><span class="food-tag">${item.tag}</span></div>
      <div class="food-info"><div class="food-title-row"><h3>${item.name}</h3><span class="food-price">${money(item.price)}</span></div>
      <p>${item.description}</p><button class="add-button" data-add="${item.id}"><i class="fa-solid fa-plus"></i> Add to order</button></div>
    </article>`).join("");
}
function saveCart() {
  localStorage.setItem("tamuCart", JSON.stringify(cart));
  renderCart();
}
function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty++;
  else cart.push({...menuItems.find(item => item.id === id), qty:1});
  saveCart();
  showToast("Added to your order.");
}
function changeQty(id, delta) {
  const item = cart.find(row => row.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(row => row.id !== id);
  saveCart();
}
function cartTotal() { return cart.reduce((sum,item) => sum + item.price * item.qty, 0); }
function renderCart() {
  const count = cart.reduce((sum,item) => sum + item.qty, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = money(cartTotal());
  document.getElementById("checkoutTotal").textContent = money(cartTotal());
  document.getElementById("cartItems").innerHTML = cart.length ? cart.map(item => `
    <div class="cart-item"><img src="${item.image}" alt=""><div><h4>${item.name}</h4><small>${money(item.price)} each</small><div class="qty-controls"><button data-qty="${item.id}" data-delta="-1">−</button><span>${item.qty}</span><button data-qty="${item.id}" data-delta="1">+</button></div></div><span class="cart-item-price">${money(item.price*item.qty)}</span></div>`).join("") : '<p class="empty-cart">Your bag is waiting for something delicious.</p>';
  document.getElementById("checkoutBtn").disabled = !cart.length;
}
function openCart() { cartDrawer.classList.add("open"); overlay.classList.add("show"); }
function closePanels() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("show");
  document.querySelectorAll(".modal.open").forEach(modal => modal.classList.remove("open"));
}
function openModal(id) {
  closePanels();
  document.getElementById(id).classList.add("open");
  overlay.classList.add("show");
}

foodGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});
document.getElementById("menuFilters").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter").forEach(filter => filter.classList.toggle("active", filter === button));
  renderMenu();
});
document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-qty]");
  if (button) changeQty(Number(button.dataset.qty), Number(button.dataset.delta));
});
document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closePanels);
overlay.addEventListener("click", closePanels);
document.getElementById("accountBtn").addEventListener("click", () => openModal("accountModal"));
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", closePanels));
document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (!cart.length) return;
  document.getElementById("checkoutTotal").textContent = money(cartTotal());
  openModal("checkoutModal");
});
document.getElementById("checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  const formData = Object.fromEntries(new FormData(event.target).entries());
  const orderCode = "TB-" + Math.floor(100000 + Math.random()*900000);
  const order = {code:orderCode,items:cart,total:cartTotal(),customer:formData,status:"Order received",created:new Date().toISOString()};
  const orders = JSON.parse(localStorage.getItem("tamuOrders") || "[]");
  orders.push(order);
  localStorage.setItem("tamuOrders", JSON.stringify(orders));
  cart = [];
  saveCart();
  event.target.reset();
  closePanels();
  showToast("Demo order placed! Your reference is " + orderCode);
  document.getElementById("trackingCode").value = orderCode;
  document.getElementById("trackingResult").textContent = "Your order " + orderCode + " has been received.";
  document.getElementById("trackingResult").scrollIntoView({behavior:"smooth",block:"center"});
});
document.getElementById("reservationDate").min = new Date().toISOString().split("T")[0];
document.getElementById("reservationForm").addEventListener("submit", event => {
  event.preventDefault();
  const booking = Object.fromEntries(new FormData(event.target).entries());
  const reservations = JSON.parse(localStorage.getItem("tamuReservations") || "[]");
  reservations.push({...booking,created:new Date().toISOString(),status:"Pending confirmation"});
  localStorage.setItem("tamuReservations", JSON.stringify(reservations));
  event.target.reset();
  showToast("Reservation request saved in this browser.");
});
document.getElementById("trackingForm").addEventListener("submit", event => {
  event.preventDefault();
  const code = document.getElementById("trackingCode").value.trim().toUpperCase();
  const orders = JSON.parse(localStorage.getItem("tamuOrders") || "[]");
  const order = orders.find(item => item.code === code);
  document.getElementById("trackingResult").textContent = order ? `${order.code}: ${order.status} · ${money(order.total)}` : "Order not found in this browser. Check the reference and try again.";
});

// CUSTOMER ACCOUNT: PHP + MYSQL REGISTRATION

const REGISTER_API =
  "https://tamubites.rf.gd/api/test-post.php";

let accountMode = "login";

const accountForm = document.getElementById("accountForm");
const accountNameWrap = document.getElementById("accountNameWrap");
const accountPhoneWrap = document.getElementById("accountPhoneWrap");
const accountSubmit = document.getElementById("accountSubmit");
const accountMessage = document.getElementById("accountMessage");

const fullNameInput = accountForm.elements["full_name"];
const phoneInput = accountForm.elements["phone"];

function setAccountMode(mode) {
  accountMode = mode;

  document.querySelectorAll("[data-tab]").forEach(tab => {
    tab.classList.toggle("active", tab.dataset.tab === mode);
  });

  const registering = mode === "register";

  accountNameWrap.classList.toggle("hidden", !registering);
  accountPhoneWrap.classList.toggle("hidden", !registering);

  fullNameInput.required = registering;
  phoneInput.required = registering;

  accountSubmit.textContent = registering
    ? "Create account"
    : "Sign in";

  accountMessage.textContent = registering
    ? "Enter your details to create your Tamu Bites account."
    : "Customer login will be connected in the next stage.";
}

document.querySelectorAll("[data-tab]").forEach(button => {
  button.addEventListener("click", () => {
    setAccountMode(button.dataset.tab);
  });
});

accountForm.addEventListener("submit", async event => {
  event.preventDefault();

  // Login will use a separate PHP endpoint.
  if (accountMode === "login") {
    showToast("Customer login is the next development stage.");
    return;
  }

  const formData = new FormData(accountForm);

  const customer = {
    full_name: formData.get("full_name").trim(),
    phone: formData.get("phone").trim(),
    email: formData.get("email").trim(),
    password: formData.get("password")
  };

  accountSubmit.disabled = true;
  accountSubmit.textContent = "Creating account...";
  accountMessage.textContent = "Connecting securely to Tamu Bites...";

  try {
    const response = await fetch(REGISTER_API, {
  method: "POST",
  headers: {
    "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
  },
  body: new URLSearchParams(customer).toString()
});

    const result = await response.json();

    if (!response.ok || result.success !== true) {
      throw new Error(result.message || "Registration failed.");
    }

    accountMessage.textContent =
      result.message || "Your account was created successfully.";

    showToast("Welcome to Tamu Bites! Registration successful.");

    accountForm.reset();
    setAccountMode("login");

    setTimeout(() => {
      closePanels();
    }, 1500);

  } catch (error) {
    console.error("Registration error:", error);

    accountMessage.textContent =
      error.message || "Unable to connect. Please try again.";

    showToast("Registration failed. Please check your details.");

  } finally {
    accountSubmit.disabled = false;
    accountSubmit.textContent =
      accountMode === "register" ? "Create account" : "Sign in";
  }
});
  
document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(link => link.addEventListener("click", () => document.getElementById("mainNav").classList.remove("open")));
document.getElementById("year").textContent = new Date().getFullYear();

renderMenu();
renderCart();
