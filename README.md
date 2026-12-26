# Personal Finance Tracker

[![Tests](https://github.com/Ykpern/finance-tracker/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/finance-tracker/actions/workflows/tests.yml)

This browser-based ledger focuses on transparent integer-cent arithmetic and a local expense dashboard. It lets a user add and remove transactions, then examine where spending is concentrated.

## How it works

The ledger stores amounts as integer cents, updates totals and persists records in browser local storage. The report derives net balance and budget status. The spending-insights module groups normalized descriptions and calculates each group's expense share, savings-rate arithmetic and budget overrun.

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

## Getting started

**Requirements:** Node.js 22 and a modern browser. The repository has no third-party package installation step.

```sh
git clone https://github.com/Ykpern/finance-tracker.git
cd finance-tracker
```

Start the local preview server:

```sh
node preview_server.js 8000
```

Visit <http://127.0.0.1:8000>. Use the application controls or sample data as appropriate, select **Generate report** in the reporting panel and export the report as JSON. Generate a second report to inspect field-level changes.

The reporting function can also run directly against the fixture without a browser:

```sh
node -e "const {analyze}=require('./budget_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Input and sample results

`items` has description, kind and amount in cents; `budget` uses major currency units in the demo.

| Field | Shape in the fixture |
| --- | --- |
| `items` | array (3 items; object) |
| `budget` | integer |

The shipped input in `examples/scenario.json` is reproduced below.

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

### What to look for in the report

The values below come from an actual local run of the shipped fixture. Arrays and long objects are summarized where necessary; the full command output contains every field. Timings, random IDs or platform-dependent measurements can vary.

| Result field | Meaning | Sample result |
| --- | --- | --- |
| `net` | Income minus expenses in cents | `6500` |
| `remainingBudget` | Budget less expense cents | `-500` |
| `engineeringAnalysis.budgetOverrun` | Positive budget overrun in cents | `500` |

The `engineeringAnalysis` section comes from `spending_insights.js`. It uses the assumptions described in the implementation notes above.

### Experiment

Enter two expenses with the same description and generate two reports to inspect grouping and changes.

## Repository map

| File or directory | Responsibility |
| --- | --- |
| [`transaction_ledger.js`](transaction_ledger.js) | Calculate balance and budget. |
| [`budget_report.js`](budget_report.js) | Parse the current scenario and assemble the primary and independent reports. |
| [`spending_insights.js`](spending_insights.js) | Group expense descriptions. |
| [`examples/scenario.json`](examples/scenario.json) | Reproducible input used by the report and tests. |
| `index.html` / `style.css` | Browser interface and responsive styling. |
| `report_history.js` | Bounded in-memory report snapshots and field-level diff. |
| `preview_server.js` | Loopback preview with a static asset allowlist and health endpoint. |
| `test_*` | Standalone core tests plus scenario, analysis and integration verification. |
| `.github/workflows/tests.yml` | CI commands for the repository. |

## Preview and report history

The preview server binds to loopback and serves a fixed set of application files. `GET /api/health` provides a simple local health response. The application runs in the browser, where the reporter keeps a bounded history of up to ten snapshots in memory and computes added, removed or changed fields (including numeric deltas). The history is discarded on page reload.

## Tests

Core checks: Decimal-to-integer conversion, income/expense/net totals and invalid input rejection.

The scenario and `spending_insights.js` tests check sample-specific behavior, the merged report and preservation of the input. The report-controller test uses a minimal DOM adapter, while the preview-server test makes real loopback HTTP requests. Report-history tests verify snapshots and field differences.

A regression check from [`test_spending_insights.js`](test_spending_insights.js) pins the following sample expectations (excerpt):

```javascript
assert.equal(result.budgetOverrun,500);
assert.equal(result.categories[0].name,"food");
```

Run the same standalone test scripts configured in GitHub Actions:

```sh
node test_transaction_ledger.js
node test_budget_report.js
node test_ui.js
node test_spending_insights.js
node test_preview_server.js
node test_report_history.js
```

## Scope and trade-offs

This is a local budget illustration, not banking synchronization, encrypted financial storage or financial advice. Browser storage may be cleared.

A natural next step would be to add import/export, data migration and optional encrypted local persistence; browser storage is not a secure financial vault.
