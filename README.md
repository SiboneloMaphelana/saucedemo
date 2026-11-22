# SauceDemo Playwright Test Automation Suite

This repository contains a Playwright end-to-end test automation suite for the
[SauceDemo](https://www.saucedemo.com/) storefront. It uses the Playwright Test
runner, reusable Page Object Models (POM), JSON test data, and browser assertions
to verify authentication, inventory, cart, checkout, navigation, and complete
customer journeys.

## Test coverage

### Authentication

- Valid credentials and Enter-key login
- Locked-out and invalid users
- Invalid username/password combinations
- Empty username and password fields
- Credential retries
- Dismissible login errors

### Inventory and products

- Inventory display and product data
- Add and remove products from the inventory
- Product sorting
- Product detail page navigation
- Cart state on product detail pages

### Cart

- Open an empty or populated cart
- Add one or multiple products
- Remove individual or all products
- Continue shopping
- Cancel checkout and return to the cart

### Checkout

- Checkout information validation
- Valid and invalid customer information
- Checkout overview item and price validation
- Item subtotal and final total calculations
- Complete checkout
- Cancel and return flows
- Multiple-product checkout

### Navigation

- Logout
- Restricted inventory access
- Cart navigation
- Reset application state
- Preserve cart state across logout and login

### Core end-to-end journeys

- Standard-user purchase from login through order completion
- Remove a cart item and continue shopping
- Logout after browsing inventory

## Project structure

```text
saucedemo/
├── .github/
│   └── workflows/
│       └── playwright.yml
├── helpers/
│   └── helpers.ts
├── pages/
│   ├── cart.page.ts
│   ├── checkout.page.ts
│   ├── inventory-item.page.ts
│   ├── login.page.ts
│   ├── navigation.page.ts
│   └── product.page.ts
├── test-data/
│   ├── checkout.data.json
│   ├── login.json
│   └── products.json
├── tests/
│   ├── auth/
│   │   ├── auth.spec.ts
│   │   └── login.spec.ts
│   ├── e2e/
│   │   └── core.spec.ts
│   ├── navigation/
│   │   └── navigation.spec.ts
│   ├── products/
│   │   ├── cart.spec.ts
│   │   └── inventory-item.spec.ts
│   └── checkout.spec.ts
├── playwright.config.ts
├── package.json
├── package-lock.json
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm

## Setup

Install project dependencies:

```bash
npm ci
```

Install Playwright browsers:

```bash
npx playwright install
```

For a CI-style environment, install browsers and operating-system dependencies:

```bash
npx playwright install --with-deps
```

## Configuration

`playwright.config.ts` defines the shared test settings:

- Base URL: `https://www.saucedemo.com/`
- Test directory: `./tests`
- Default browser project: Chromium
- Parallel test execution
- CI retries and a single worker for CI runs
- Screenshots for failed tests
- Traces on the first retry
- HTML report output

## Running the tests

Run the complete suite:

```bash
npx playwright test
```

Run the Chromium project:

```bash
npx playwright test --project=chromium
```

Run with the browser visible:

```bash
npx playwright test --headed
```

Run a specific test area:

```bash
npx playwright test tests/auth/login.spec.ts
npx playwright test tests/products/cart.spec.ts
npx playwright test tests/checkout.spec.ts
npx playwright test tests/navigation/navigation.spec.ts
npx playwright test tests/e2e/core.spec.ts
```

Run only tests whose titles match a pattern:

```bash
npx playwright test --grep "checkout"
```

Run one test file in debug mode:

```bash
npx playwright test tests/e2e/core.spec.ts --debug
```

## Viewing reports and traces

Open the HTML report after a test run:

```bash
npx playwright show-report
```

In Playwright, failed-test output may include screenshots and traces in:

- `test-results/`
- `playwright-report/`

Both output directories are excluded by `.gitignore`.

## Test design

The suite follows a Page Object Model approach:

- Page classes contain locators and page-specific actions.
- Tests contain Arrange-Act-Assert scenarios.
- Shared JSON files supply credentials, products, and checkout information.
- `Helpers.getPriceSummary()` calculates checkout totals consistently.
- Every test starts from the configured base URL.
- Start/end lifecycle messages are logged for traceability.

## SauceDemo-specific defects

Some SauceDemo user types intentionally expose application defects. Tests that
document those known defects use Playwright's `test.fail()` behavior when they
are expected to fail. A test marked with `test.fail()` will pass as a suite
result when the documented defect occurs.

Known defect coverage includes:

- Problem-user cart and checkout behavior
- Error-user cart add and remove behavior

These markers distinguish application defects from test automation defects.

## Continuous integration

The GitHub Actions workflow in `.github/workflows/playwright.yml`:

- Runs on pushes and pull requests to `main` or `master`
- Uses the Node.js LTS release
- Installs npm dependencies with `npm ci`
- Installs Chromium and operating-system dependencies
- Runs the full Playwright suite
- Uploads the generated HTML report as a workflow artifact

## Maintenance

When changing the application flow:

1. Update locators or actions in the relevant file under `pages/`.
2. Update or extend JSON data under `test-data/`.
3. Add or update tests in the matching area under `tests/`.
4. Run the affected spec, then run the Chromium suite.
5. Review failures, screenshots, and traces before updating defect markers.
