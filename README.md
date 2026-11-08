# SauceDemo Playwright Automation

This project contains automated browser tests for the SauceDemo demo website using Playwright. It validates key login flows and error handling scenarios, such as valid credentials, invalid credentials, locked-out users, empty fields, and keyboard-triggered login.

## What this project covers

- Login with correct credentials
- Login triggered by the Enter key
- Locked-out user validation
- Invalid username/password handling
- Empty field validation
- Error message dismissal
- Page Object Model structure for reuse and clarity

## Project structure

```text
saucedemo/
├── pages/
│   └── login.page.ts
├── tests/
│   └── auth/
│       └── login.spec.ts
├── playwright.config.ts
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Prerequisites

Before running the tests, make sure you have:

- Node.js 18 or newer
- npm

## Setup

From the project root, install the dependencies:

```bash
npm install
```

Install the Playwright browsers used by the project:

```bash
npx playwright install
```

## Run the tests

Run the full suite:

```bash
npx playwright test
```

Run only the login spec:

```bash
npx playwright test tests/auth/login.spec.ts
```

Run in headed mode so the browser is visible:

```bash
npx playwright test --headed
```

Run a specific browser project (currently configured for Chromium):

```bash
npx playwright test --project=chromium
```

## Viewing the report

After a test run, open the HTML report:

```bash
npx playwright show-report
```

## Notes

- The base URL is configured in `playwright.config.ts` to use the public SauceDemo site.
- The tests use the Playwright Test runner and page object model for maintainability.
- The project is designed for quick validation of login flows and UI validation in a demo e-commerce environment.
