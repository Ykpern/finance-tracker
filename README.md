# Personal Finance Tracker

Track income and expenses locally; calculate net balance and totals. Amounts are stored as integer cents. Data stays in the browser.

## Run

Open index.html directly or run `python -m http.server 8000` in this folder and visit http://localhost:8000.

## Test

```sh
node test_transaction_ledger.js
```

Requires a modern browser. No dependencies, external services or account needed. Browser data may be deleted if local storage is cleared.

## Design and implementation

**Domain:** Local-first transaction model

JavaScript stores structured transactions with integer cents, calculates income/expense totals and updates the DOM after localStorage writes.

## Data contract and behavior

Entries have id, description, cents and kind. Removing a transaction filters its ID from local state.

## Repository structure

| File | Responsibility |
|---|---|
| transaction_ledger.js | Core implementation and application entry point |
| index.html / style.css | Responsive interface |
| test_transaction_ledger.js | Automated functional checks |
| .github/workflows/tests.yml | GitHub Actions workflow |

## Test coverage

Decimal-to-integer conversion, income/expense/net totals and invalid input rejection.

The test suite runs locally without third-party dependencies or production credentials. Continuous integration executes the same project-level test command.

## Engineering trade-offs and next steps

This repository is a self-contained implementation prototype. For a larger or production deployment: Add import/export, data migration and optional encrypted local persistence; browser storage is not a secure financial vault.

## Advanced reporting dashboard

Compare income and expenses with a configurable monthly budget, group transactions, identify largest expenses, and export a local analytics report.

The additional report panel reads the application's current local state, processes it through an independent data analysis module, and offers an explicit JSON export. No external network requests are required by this feature.

Run both test suites:

    node test_transaction_ledger.js
    node test_budget_report.js

The advanced logic lives in budget_report.js, the reproducible input in examples/scenario.json, and the independent verification in test_budget_report.js.

The browser-side reporting events can additionally be verified with node test_ui.js. This test exercises the report generation and export controls through a minimal DOM adapter; real browser/device compatibility still requires manual testing.

## Domain-specific architecture

**Expense category concentration and cash-flow solvency.** The independent `spending_insights.js` analysis runs on the browser's current state and on the sample fixture, with results included under `engineeringAnalysis` in the reporting panel. No external services or dependencies are needed.

| Module | Responsibility |
|---|---|
| `transaction_ledger.js` | Domain model and interactive application |
| `budget_report.js` | JSON reporting and export orchestration |
| `spending_insights.js` | Expense category concentration and cash-flow solvency |
| `test_transaction_ledger.js`, `test_budget_report.js` | Core and report checks |
| `test_spending_insights.js` | Domain behavior, integration and input immutability |
| `test_ui.js` | Browser report-controller verification |

Run the new analysis suite with `node test_spending_insights.js`. The report panel exercises the same function directly in the browser.

## Local preview and report comparisons

Run `node preview_server.js 8000` and open http://127.0.0.1:8000. The loopback preview server serves an explicit asset allowlist and a health endpoint; it does not expose the repository directory. Report generation also maintains an in-memory, bounded history in `report_history.js`. Generate two reports to inspect added, removed and changed fields, including numerical deltas. The history is discarded on reload. `test_preview_server.js` exercises real HTTP requests and `test_report_history.js` verifies snapshot and diff behavior.
