# Personal Finance Tracker

Track income and expenses locally; calculate net balance and totals. Amounts are stored as integer cents. Data stays in the browser.

## Run

Open index.html directly or run `python -m http.server 8000` in this folder and visit http://localhost:8000.

## Test

```sh
node test_app.js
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
| app.js | Core implementation and application entry point |
| index.html / style.css | Responsive interface |
| test_app.js | Automated functional checks |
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

    node test_app.js
    node test_advanced.js

The advanced logic lives in advanced.js, the reproducible input in examples/scenario.json, and the independent verification in test_advanced.js.

The browser-side reporting events can additionally be verified with node test_ui.js. This test exercises the report generation and export controls through a minimal DOM adapter; real browser/device compatibility still requires manual testing.
