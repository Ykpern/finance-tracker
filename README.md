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
