# Personal Finance Tracker

This browser-based ledger focuses on transparent integer-cent arithmetic and a local expense dashboard. It lets a user add and remove transactions, then examine where spending is concentrated.

[![Tests](https://github.com/Ykpern/finance-tracker/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/finance-tracker/actions/workflows/tests.yml)

## Run the application

**Runtime:** Node.js 22 and a modern browser; no npm installation required.

```sh
git clone https://github.com/Ykpern/finance-tracker.git
cd finance-tracker
node preview_server.js 8000
```

Open <http://127.0.0.1:8000>, use the application controls and select **Generate report** in the reporting panel. For a direct terminal run of the sample:

```sh
node -e "const {analyze}=require('./budget_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## A ledger example in integer cents

The fixture records income of 10,000 cents and expenses of 2,300 and 1,200 cents. Net balance is 6,500 cents; expenses exceed the example budget by 500 cents. All figures are fictional inputs.

- Income minus expenses in cents: `6500` (`net`)
- Budget less expense cents: `-500` (`remainingBudget`)
- Positive budget overrun in cents: `500` (`engineeringAnalysis.budgetOverrun`)

Input from [`examples/scenario.json`](examples/scenario.json):

```json
{
  "items": [
    {
      "kind": "income",
      "cents": 10000,
      "description": "Income"
    },
    {
      "kind": "expense",
      "cents": 2300,
      "description": "Food"
    },
    {
      "kind": "expense",
      "cents": 1200,
      "description": "Travel"
    }
  ],
  "budget": 30
}
```

`items` has description, kind and amount in cents; `budget` uses major currency units in the demo.

## Try it yourself

Enter two expenses with the same description and generate two reports to inspect grouping and changes.

## Money representation and grouping

The ledger stores amounts as integer cents, updates totals and persists records in browser local storage. The report derives net balance and budget status. The spending-insights module groups normalized descriptions and calculates each group's expense share, savings-rate arithmetic and budget overrun.

Integer cents avoid binary floating-point error in the ledger. Normalized descriptions group expenses for the report without modifying the underlying transactions; browser data is local, not connected to financial accounts.

### Integer-cent ledger and budget insights

The browser report derives balance and budget from local records, then the independent grouping calculates expense concentration.

```mermaid
flowchart TD
    A["Transaction records in browser storage"] --> B{"Next transaction kind?"}
    B -->|Income| C["Accumulate income cents"]
    B -->|Expense| D["Accumulate expense cents"]
    D --> E["Group normalized expense description"]
    B -->|Invalid| X["Reject invalid transaction"]
    C --> F{"More records?"}
    E --> F
    F -->|Yes| B
    F -->|No| G["Calculate net and budget overrun"]
    F -->|No| H["Rank categories by expense amount and share"]
    G --> I["Generate JSON report"]
    H --> I
    I --> J["Retain in-memory snapshot and export if requested"]
```

## Implementation entry points

- [`transaction_ledger.js`](transaction_ledger.js) — Calculate balance and budget. Code: `totals`, `add`, `remove`, `initialize`.
- [`budget_report.js`](budget_report.js) — Report history and JSON export (scenario orchestration). Code: `baseAnalyze`, `analyze`, `readData`.
- [`spending_insights.js`](spending_insights.js) — Group expense descriptions. Code: `inspect`.

## Report snapshots

Generate another report after editing a scenario. [`report_history.js`](report_history.js) compares changed, added and removed fields, including numeric deltas. Ten in-memory snapshots maximum; reload clears them. [`preview_server.js`](preview_server.js) serves [`index.html`](index.html), [`style.css`](style.css) and `GET /api/health`.

## What this prototype does not provide

This is a local budget illustration, not banking synchronization, encrypted financial storage or financial advice. Browser storage may be cleared.

Further work: Add import/export, data migration and optional encrypted local persistence; browser storage is not a secure financial vault.

## Automated checks

Commands in [GitHub Actions](.github/workflows/tests.yml):

```sh
node test_transaction_ledger.js
node test_budget_report.js
node test_ui.js
node test_spending_insights.js
node test_preview_server.js
node test_report_history.js
```

[`test_spending_insights.js`](test_spending_insights.js) checks the sample invariants, including:

```javascript
assert.equal(result.budgetOverrun,500);
assert.equal(result.categories[0].name,"food");
```

Core checks: Decimal-to-integer conversion, income/expense/net totals and invalid input rejection.
