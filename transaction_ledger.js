"use strict";

function totals(items) {
  return items.reduce((result, item) => {
    if (item.kind === "income") result.income += item.cents;
    else result.expense += item.cents;
    result.net = result.income - result.expense;
    return result;
  }, { income: 0, expense: 0, net: 0 });
}

function add(items, description, amount, kind, id) {
  const cents = Math.round(Number(amount) * 100);
  if (!description.trim() || !Number.isSafeInteger(cents) || cents <= 0 ||
      !["income", "expense"].includes(kind)) {
    throw new Error("Enter a valid transaction");
  }
  return [...items, { id, description: description.trim(), cents, kind }];
}

function remove(items, id) {
  return items.filter(item => item.id !== id);
}

function initialize() {
  const $ = id => document.getElementById(id);
  const key = "ep-finance-v1";
  let items = [];
  try {
    items = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(items)) items = [];
  } catch {
    items = [];
  }

  function format(cents) {
    return (cents / 100).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function render() {
    const summary = totals(items);
    $("balance").textContent = format(summary.net);
    $("totals").textContent = "Income " + format(summary.income) + " · Expenses " + format(summary.expense);
    $("items").replaceChildren();
    for (const item of [...items].reverse()) {
      const row = document.createElement("li");
      const text = document.createElement("span");
      text.textContent = item.description + " · " + (item.kind === "income" ? "+" : "-") + format(item.cents);
      const button = document.createElement("button");
      button.textContent = "Remove";
      button.className = "danger";
      button.addEventListener("click", () => {
        items = remove(items, item.id);
        save();
      });
      row.append(text, button);
      $("items").append(row);
    }
    if (!items.length) $("items").textContent = "No transactions yet.";
  }

  function save() {
    localStorage.setItem(key, JSON.stringify(items));
    render();
  }

  $("form").addEventListener("submit", event => {
    event.preventDefault();
    try {
      items = add(items, $("description").value, $("amount").value, $("kind").value, crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
      save();
      event.target.reset();
    } catch (error) {
      alert(error.message);
    }
  });
  render();
}

if (typeof module !== "undefined") module.exports = { totals, add, remove };
if (typeof document !== "undefined") initialize();
