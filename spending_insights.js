// Expense category concentration and cash-flow solvency.
(function () {
"use strict";
function inspect({items,budget}) {
  const categories = new Map();
  let income = 0, expense = 0;
  for (const item of items) {
    if (!Number.isSafeInteger(item.cents) || item.cents < 0) throw Error("Invalid amount");
    if (item.kind === "income") income += item.cents;
    else if (item.kind === "expense") {
      expense += item.cents;
      const key = item.description.trim().toLowerCase();
      categories.set(key, (categories.get(key)||0)+item.cents);
    } else throw Error("Unknown transaction type");
  }
  const ranked = [...categories].map(([name,cents])=>({name,cents,share:expense?cents/expense:0})).sort((a,b)=>b.cents-a.cents);
  return {categories:ranked,savingsRate:income?(income-expense)/income:null,
    budgetOverrun:Math.max(0,expense-Math.round(budget*100))};
}
if (typeof module !== "undefined") module.exports = { inspect };
else globalThis.projectInsight = inspect;
})();
