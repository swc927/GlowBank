// app.js - GlowBank by SWC
// Starting balance and safe arithmetic. British English comments.
const STARTING_BALANCE = 300000000.0; // three hundred million SGD
let balance = STARTING_BALANCE;
let totalIncoming = 0;
let totalOutgoing = 0;
let autoIncome = true;

function formatMoney(n) {
  return n.toLocaleString("en-SG", {
    style: "currency",
    currency: "SGD",
    maximumFractionDigits: 2,
  });
}

function createIncomeTypes() {
  // Build many realistic income sources by combining templates and categories
  const categories = [
    { name: "Salary", range: [3000, 20000] },
    { name: "Rental", range: [800, 15000] },
    { name: "Dividends", range: [50, 5000] },
    { name: "Interest", range: [5, 800] },
    { name: "Freelance", range: [50, 5000] },
    { name: "Course sales", range: [5, 20000] },
    { name: "YouTube ads", range: [1, 15000] },
    { name: "Affiliate", range: [1, 8000] },
    { name: "Ecommerce", range: [5, 30000] },
    { name: "Crypto yields", range: [1, 50000] },
    { name: "Stock trading", range: [10, 70000] },
    { name: "Consulting", range: [50, 100000] },
    { name: "Royalties", range: [10, 5000] },
    { name: "Grants", range: [100, 20000] },
    { name: "Microtask", range: [1, 200] },
    { name: "Tips", range: [1, 1500] },
    { name: "Ads", range: [1, 12000] },
    { name: "Sponsorship", range: [100, 50000] },
  ];

  const modifiers = [
    "from local client",
    "from overseas client",
    "for project A",
    "monthly payout",
    "quarterly payout",
    "platform payout",
    "market gains",
    "cashback",
    "promo rebate",
    "seasonal sale",
    "royalty payment",
    "platform fees",
    "residual income",
    "licensing",
    "sponsorship deal",
    "ad monetisation",
    "affiliate commission",
    "refunds",
    "refunds adjustments",
  ];

  const specific = [
    "Shopee sales", "Lazada sales", "Carpark rental", "Storage rental", "Office rent", "Airbnb",
    "Patreon pledges", "Course platform payout", "Udemy sale", "Teachable sale", "Etsy sale",
    "Shopify order", "Fiverr order", "Upwork payout", "Taskrabbit task", "Stock dividend", "DRIP dividend",
    "Bond coupon", "P2P lending return", "Cashback credit card", "Cashback app", "Insurance rebate",
    "Government grant", "Research stipend", "Scholarship", "Patent royalty", "Book royalty",
    "Podcast sponsorship", "Event ticket sales", "Workshop fee", "Seminar fee", "Merch sales",
    "Twitch subs", "Instagram collab", "TikTok creator fund",
    // Added large asset events
    "Property sale", "Mansion sale"
  ];

  const incomeTypes = new Set();
  specific.forEach((s) => incomeTypes.add(s));

  // produce combinations until we have 300 unique entries
  const maxCount = 300;
  while (incomeTypes.size < maxCount) {
    const cat = categories[Math.floor(Math.random() * categories.length)];
    const mod = modifiers[Math.floor(Math.random() * modifiers.length)];
    const name = `${cat.name} ${mod}`;
    incomeTypes.add(name);
  }

  // Convert to array with representative ranges
  return Array.from(incomeTypes).map((name) => {
    // choose a category range by detecting keywords
    let range = [50, 2000];
    if (/Salary/i.test(name)) range = [3000, 20000];
    else if (/Rental|Airbnb|rent|rental/i.test(name)) range = [500, 15000];
    // realistic property and luxury property sales
    else if (/Property sale|Real estate sale|Condo sale|HDB sale/i.test(name))
      range = [500000, 8000000];
    else if (/Mansion sale|Luxury property sale|GCB sale|Good class bungalow sale/i.test(name))
      range = [8000000, 80000000];
    else if (/Dividends|Dividend|DRIP/i.test(name)) range = [10, 5000];
    else if (/Crypto|market|trading|Stock|stock|P2P/i.test(name)) range = [10, 50000];
    else if (/Course|Udemy|Teachable|Workshop/i.test(name)) range = [5, 20000];
    else if (/YouTube|Twitch|Ads|ad|sponsorship|Instagram|TikTok|Twitch/i.test(name)) range = [1, 50000];
    else if (/Ecommerce|Shopify|Shopee|Lazada|Etsy/i.test(name)) range = [1, 30000];
    else if (/Freelance|Consulting|Contract|Client|project/i.test(name)) range = [50, 100000];
    return { name, range };
  });
}

const INCOME_TYPES = createIncomeTypes();

function randomFromRange([a, b]) {
  return Math.round((Math.random() * (b - a) + a) * 100) / 100;
}

// DOM helpers
const loginBtn = document.getElementById("loginBtn");
const mainEl = document.getElementById("main");
const shellEl = document.getElementById("appShell");
const balanceEl = document.getElementById("balance");
const txList = document.getElementById("txList");
const transferBtn = document.getElementById("transferBtn");
const toAccountInput = document.getElementById("toAccount");
const amountInput = document.getElementById("amount");
const streamsEl = document.getElementById("streams");
const addFakeBtn = document.getElementById("addFakeIncome");
const toggleAutoBtn = document.getElementById("toggleAuto");
const totalInEl = document.getElementById("totalIn");
const totalOutEl = document.getElementById("totalOut");
const triggerSaleBtn = document.getElementById("triggerSale");

function updateBalanceUI() {
  balanceEl.textContent = formatMoney(balance);
  totalInEl.textContent = formatMoney(totalIncoming);
  totalOutEl.textContent = formatMoney(totalOutgoing);
}

function addTransaction({ type = "income", title = "Income", amount = 0, note = "" }) {
  const el = document.createElement("div");
  el.className = "tx " + (type === "income" ? "income" : "out");
  el.innerHTML = `<div class="meta"><div class="title"></div><div class="subtitle"></div></div><div class="amt">${formatMoney(amount)}</div>`;
  el.querySelector(".title").textContent = title;
  el.querySelector(".subtitle").textContent = "Simulation · " + note;
  txList.prepend(el);
  while (txList.children.length > 400) txList.removeChild(txList.lastChild);
}

function deposit(amount, title, note) {
  amount = Number(amount);
  if (isNaN(amount) || amount <= 0) return false;
  balance = Math.round((balance + amount) * 100) / 100;
  totalIncoming = Math.round((totalIncoming + amount) * 100) / 100;
  addTransaction({ type: "income", title, amount, note });
  updateBalanceUI();
  return true;
}

function withdraw(amount, title, note) {
  amount = Number(amount);
  if (isNaN(amount) || amount <= 0) return { ok: false, err: "invalid" };
  if (amount > balance) return { ok: false, err: "insufficient" };
  balance = Math.round((balance - amount) * 100) / 100;
  totalOutgoing = Math.round((totalOutgoing + amount) * 100) / 100;
  addTransaction({ type: "out", title, amount, note });
  updateBalanceUI();
  return { ok: true };
}

loginBtn.addEventListener("click", () => {
  loginBtn.disabled = true;
  loginBtn.textContent = "Logging in...";
  setTimeout(() => {
    document.getElementById("loginScreen").style.display = "none";
    shellEl.classList.remove("hidden");
    updateBalanceUI();
    seedInitialTransactions();
    startAutoIncome();
  }, 700);
});

transferBtn.addEventListener("click", () => {
  const to = toAccountInput.value.trim() || "External Account";
  const amtStr = amountInput.value.trim().replace(/,/g, "");
  const amt = parseFloat(amtStr);
  if (isNaN(amt) || amt <= 0) {
    alert("Please enter a valid amount greater than 0");
    return;
  }
  const res = withdraw(amt, `Transfer to ${to}`, `Sent to ${to}`);
  if (!res.ok) {
    if (res.err === "insufficient") alert("Insufficient funds");
    else alert("Transfer failed");
    return;
  }
  amountInput.value = "";
  toAccountInput.value = "";
});

addFakeBtn.addEventListener("click", () => {
  simulateSingleIncome();
});

toggleAutoBtn.addEventListener("click", () => {
  autoIncome = !autoIncome;
  toggleAutoBtn.textContent = autoIncome ? "Pause auto income" : "Resume auto income";
});

if (triggerSaleBtn) {
  triggerSaleBtn.addEventListener("click", () => {
    const amount = Math.round((Math.random() * (80000000 - 8000000) + 8000000) / 100) * 100;
    deposit(amount, "Mansion sale", "Asset disposal test");
  });
}

// Streams UI
function refreshStreams() {
  streamsEl.innerHTML = "";
  const sample = INCOME_TYPES.slice(0, 20);
  sample.forEach((s) => {
    const div = document.createElement("div");
    div.className = "stream";
    div.innerHTML = `<div>${s.name}</div><div class="mini">${formatMoney(randomFromRange(s.range))}</div>`;
    streamsEl.appendChild(div);
  });
}

function seedInitialTransactions() {
  const starters = [
    { title: "Opening Balance", amount: STARTING_BALANCE, type: "income", note: "System seed" },
    { title: "Salary October", amount: 12000, type: "income", note: "Monthly salary" },
    { title: "Rental payout", amount: 3200, type: "income", note: "Property rental" },
    { title: "Grocery shopping", amount: -420.55, type: "out", note: "Daily spend" },
    { title: "Utility bills", amount: -210.8, type: "out", note: "Electricity and water" },
  ];
  starters.forEach((s) => {
    if (s.type === "income") deposit(s.amount, s.title, s.note);
    else withdraw(Math.abs(s.amount), s.title, s.note);
  });
  refreshStreams();
}

// Rare big income generator
function maybeTriggerRareSale() {
  if (Math.random() < 0.02) {
    const mansion = Math.random() < 0.25;
    const title = mansion ? "Mansion sale" : "Property sale";
    const range = mansion ? [8000000, 80000000] : [500000, 8000000];
    const raw = randomFromRange(range);
    const amount = Math.round(raw / 100) * 100;
    deposit(amount, title, "Asset disposal");
    if (Math.random() < 0.6) {
      const fee = Math.round((amount * (mansion ? 0.01 : 0.015)) / 100) * 100;
      withdraw(fee, "Sale related fees", "Legal and agent services");
    }
  }
}

let incomeTimer = null;
function startAutoIncome() {
  if (incomeTimer) clearInterval(incomeTimer);
  incomeTimer = setInterval(() => {
    if (!autoIncome) return;
    const count = Math.random() < 0.2 ? 3 : Math.random() < 0.4 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const item = INCOME_TYPES[Math.floor(Math.random() * INCOME_TYPES.length)];
      const amt = randomFromRange(item.range);
      deposit(amt, item.name, "Auto incoming");
    }
    // rare big event
    maybeTriggerRareSale();
    // occasional outgoings
    if (Math.random() < 0.12) {
      const outAmt = Math.round((Math.random() * 50000 + 20) * 100) / 100;
      if (outAmt < balance * 0.5) withdraw(outAmt, "Large purchase", "Card payment");
    }
  }, 3500);
}

// initial UI setup
balanceEl.textContent = formatMoney(balance);
updateBalanceUI();
refreshStreams();
