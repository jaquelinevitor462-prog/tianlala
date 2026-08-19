const MENU = [
  {
    id: "puff",
    name: "手作泡芙",
    cat: "pastry",
    price: 10,
    desc: "学生兼职纯手工，当天现烤小泡芙，壳脆心空，再手工添加现打发淡奶油。一口酥、一口凉甜。",
    img: "assets/menu/puff.jpg",
    today: true
  },
  {
    id: "pineapple-toast",
    name: "菠萝吐司",
    cat: "bread",
    price: 16,
    desc: "厚切吐司烤到边焦里软，中间一整片菠萝，酸甜裹着黄油香。",
    img: "assets/menu/pineapple-toast.jpg",
    today: true
  },
  {
    id: "almond-bun",
    name: "焦糖杏仁包",
    cat: "pastry",
    price: 15,
    desc: "表面焦糖拉丝，铺一层杏仁片，外脆里软，趁热最好吃。",
    img: "assets/menu/almond-bun.jpg",
    today: true
  },
  {
    id: "fruit-box",
    name: "水果盒子蛋糕",
    cat: "cake",
    price: 15,
    desc: "淡奶油打底，芒果丁、草莓和奥利奥碎各占一块。盒子装，冷藏更好吃。",
    img: "assets/menu/fruit-box.jpg",
    today: true
  },
  {
    id: "mango-box",
    name: "芒果盒子蛋糕",
    cat: "cake",
    price: 15,
    desc: "厚奶油上铺满芒果丁，表面一层果冻亮光。清甜不腻，适合饭后一小盒。",
    img: "assets/menu/mango-box.jpg",
    today: true
  }
];

const CC_ITEM = {
  id: "cici-apple",
  name: "喜之郎CICI 苹果味果汁果冻爽 150g",
  price: 3.5,
  img: "assets/cc/cici-apple.jpg"
};

const ZN_ITEM = {
  id: "zhongnanhai-blueberry",
  name: "中南海 蓝莓·薄荷爆珠",
  price: 25,
  img: "assets/cc/zhongnanhai-blueberry.jpg"
};

const CONE_ITEM = {
  id: "cc-cone",
  name: "cc 亲送小甜筒",
  price: 999,
  img: "assets/cc/cc-cone.jpg"
};

const CATALOG = MENU.concat([CC_ITEM, ZN_ITEM, CONE_ITEM]);
const cart = loadCart();
let filter = "all";

const menuGrid = document.getElementById("menuGrid");
const wishList = document.getElementById("wishList");
const wishEmpty = document.getElementById("wishEmpty");
const todayList = document.getElementById("todayList");
const todayDate = document.getElementById("todayDate");
const nav = document.getElementById("nav");
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
const orderForm = document.getElementById("orderForm");
const formOk = document.getElementById("formOk");
const cartBtn = document.getElementById("cartBtn");
const cartClose = document.getElementById("cartClose");
const cartMask = document.getElementById("cartMask");
const cartDrawer = document.getElementById("cartDrawer");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const cartCheckout = document.getElementById("cartCheckout");
const cartClear = document.getElementById("cartClear");
const toast = document.getElementById("toast");

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem("tianlala-cart") || "{}");
    return raw && typeof raw === "object" ? raw : {};
  } catch (err) {
    return {};
  }
}

function saveCart() {
  localStorage.setItem("tianlala-cart", JSON.stringify(cart));
}

function findProduct(id) {
  return CATALOG.find((item) => item.id === id);
}

function cartEntries() {
  return Object.entries(cart)
    .map(([id, qty]) => ({ item: findProduct(id), qty: Number(qty) || 0 }))
    .filter((row) => row.item && row.qty > 0);
}

function cartQty() {
  return cartEntries().reduce((sum, row) => sum + row.qty, 0);
}

function cartSum() {
  return cartEntries().reduce((sum, row) => sum + row.item.price * row.qty, 0);
}

function addToCart(id, qty) {
  const next = Math.max(1, Number(qty) || 1);
  cart[id] = (Number(cart[id]) || 0) + next;
  saveCart();
  renderCart();
  showToast("已加入购物车");
}

function setQty(id, qty) {
  const next = Number(qty) || 0;
  if (next <= 0) delete cart[id];
  else cart[id] = next;
  saveCart();
  renderCart();
}

function showToast(text) {
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(showToast.tid);
  showToast.tid = setTimeout(function () { toast.hidden = true; }, 1600);
}

function openCart(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  if (!cartDrawer || !cartMask) return;
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartMask.hidden = false;
  cartMask.classList.add("is-open");
  document.body.classList.add("cart-open");
}

function closeCart() {
  if (!cartDrawer || !cartMask) return;
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartMask.classList.remove("is-open");
  cartMask.hidden = true;
  document.body.classList.remove("cart-open");
}

window.tianlalaOpenCart = openCart;
window.tianlalaCloseCart = closeCart;

function renderMenu() {
  const items = MENU.filter((item) => filter === "all" || item.cat === filter);
  menuGrid.innerHTML = items.map((item) => `
    <article class="card">
      <div class="card-media"><img src="${item.img}" alt="${item.name}" /></div>
      <div class="card-body">
        <div class="card-top">
          <h3>${item.name}</h3>
          <span class="price">¥${item.price}</span>
        </div>
        <p>${item.desc}</p>
        <button class="wish-btn" data-add="${item.id}" type="button">加入购物车</button>
      </div>
    </article>
  `).join("");
}

function renderWish() {
  const rows = cartEntries();
  wishList.innerHTML = rows.map(({ item, qty }) => `
    <li><span>${item.name} × ${qty}</span><span>¥${item.price * qty}</span></li>
  `).join("");
  wishEmpty.hidden = rows.length > 0;
}

function renderToday() {
  const now = new Date();
  todayDate.textContent = now.toLocaleDateString("zh-CN", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
  todayList.innerHTML = MENU.filter((item) => item.today).map((item) => `
    <li><span>${item.name}</span><span>¥${item.price}</span></li>
  `).join("");
}

function renderCart() {
  const rows = cartEntries();
  const count = cartQty();
  cartCount.textContent = String(count);
  cartCount.hidden = count === 0;
  cartItems.innerHTML = rows.map(({ item, qty }) => `
    <li class="cart-item">
      <img src="${item.img}" alt="" />
      <div>
        <h4>${item.name}</h4>
        <p>¥${item.price} × ${qty}</p>
        <div class="qty-ctrl">
          <button type="button" data-qty="${item.id}" data-delta="-1">−</button>
          <span>${qty}</span>
          <button type="button" data-qty="${item.id}" data-delta="1">+</button>
        </div>
        <button class="cart-item-remove" type="button" data-remove="${item.id}">移除</button>
      </div>
      <strong>¥${item.price * qty}</strong>
    </li>
  `).join("");
  cartEmpty.hidden = rows.length > 0;
  cartTotal.textContent = "¥" + cartSum();
  renderWish();
}

menuGrid.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-add]");
  if (!btn) return;
  addToCart(btn.dataset.add, 1);
});

document.getElementById("filters").addEventListener("click", (event) => {
  const btn = event.target.closest(".chip");
  if (!btn) return;
  filter = btn.dataset.filter;
  document.querySelectorAll(".chip").forEach((el) => el.classList.toggle("is-on", el === btn));
  renderMenu();
});

const ccAddBtn = document.getElementById("ccAddBtn");
if (ccAddBtn) {
  ccAddBtn.addEventListener("click", () => {
    const qty = Number(document.getElementById("ccQty").value) || 1;
    addToCart(CC_ITEM.id, qty);
  });
}
const znAddBtn = document.getElementById("znAddBtn");
if (znAddBtn) {
  znAddBtn.addEventListener("click", () => {
    const qty = Number(document.getElementById("znQty").value) || 1;
    addToCart(ZN_ITEM.id, qty);
  });
}
const coneAddBtn = document.getElementById("coneAddBtn");
if (coneAddBtn) {
  coneAddBtn.addEventListener("click", () => {
    const qty = Number(document.getElementById("coneQty").value) || 1;
    addToCart(CONE_ITEM.id, qty);
  });
}

if (cartBtn) cartBtn.addEventListener("click", openCart);
if (cartClose) cartClose.addEventListener("click", closeCart);
if (cartMask) cartMask.addEventListener("click", closeCart);
document.addEventListener("click", (event) => {
  if (event.target.closest("#cartBtn")) openCart(event);
});
cartClear.addEventListener("click", () => {
  Object.keys(cart).forEach((id) => delete cart[id]);
  saveCart();
  renderCart();
});
cartCheckout.addEventListener("click", () => {
  closeCart();
  document.getElementById("order").scrollIntoView({ behavior: "smooth" });
});
cartItems.addEventListener("click", (event) => {
  const qtyBtn = event.target.closest("[data-qty]");
  if (qtyBtn) {
    const id = qtyBtn.dataset.qty;
    setQty(id, (Number(cart[id]) || 0) + Number(qtyBtn.dataset.delta));
    return;
  }
  const removeBtn = event.target.closest("[data-remove]");
  if (removeBtn) setQty(removeBtn.dataset.remove, 0);
});

window.addEventListener("scroll", () => {
  nav.classList.toggle("is-solid", window.scrollY > 40);
});

navToggle.addEventListener("click", () => {
  navLinks.classList.toggle("is-open");
});
navLinks.addEventListener("click", () => navLinks.classList.remove("is-open"));

const dateInput = orderForm.elements.date;
const minDate = new Date();
if (minDate.getDay() === 1) minDate.setDate(minDate.getDate() + 1);
dateInput.min = minDate.toISOString().slice(0, 10);

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(orderForm));
  data.items = cartEntries().map(({ item, qty }) => ({
    id: item.id,
    name: item.name,
    qty,
    price: item.price
  }));
  data.total = cartSum();
  localStorage.setItem("tianlala-order", JSON.stringify(data));
  formOk.hidden = false;
  orderForm.reset();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCart();
});

renderMenu();
renderToday();
renderCart();
