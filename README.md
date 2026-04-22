# Demo Web Shop - Playwright (TS) + Page Object Model

Automates the test case:

**Place order with multiple products (apply price calculation checks)**  
Website: https://demowebshop.tricentis.com

## Tech Stack
- Playwright Test Runner (TypeScript)
- Page Object Model (POM)
- External test data (JSON by default, CSV optional)
- Reports:
  - Playwright HTML Report (built-in)
  - Allure results (via `allure-playwright`)

---

## Project Structure

```
demowebshop-playwright-pom/
  src/
    pages/                 # Page Objects
    utils/                 # currency parsing, data loading
  tests/                   # Playwright tests
  test-data/               # JSON/CSV test data
  docs/                    # Bonus: AI acceleration document (PDF/DOCX)
  playwright.config.ts
  .env.example
```

---

## Prerequisites
- Node.js 18+ (recommended)
- npm
- (Optional) Allure CLI installed locally if you want to generate/open Allure HTML report

---

## Setup

```bash
npm install
npx playwright install
```

Create your environment file:

```bash
cp .env.example .env
```

### Environment variables

| Key | Required | Description |
|---|---:|---|
| `BASE_URL` | No | Defaults to `https://demowebshop.tricentis.com` |
| `ORDER_DATA_FILE` | No | Path to JSON/CSV file (default: `test-data/order-multiple-products.json`) |
| `HEADED` | No | `true` to run headed (useful locally) |
| `CUSTOMER_EMAIL` | No | (Optional) If you want to login instead of guest checkout |
| `CUSTOMER_PASSWORD` | No | (Optional) If you want to login instead of guest checkout |

> **Important:** Do not store personal accounts or API keys in the repo. Use `.env` (which is gitignored).

---

## Test Data

### JSON (default)
`test-data/order-multiple-products.json`

- `products[]` list of product names and quantities
- `guest` billing info (safe dummy values)

### CSV (optional)
`test-data/order-multiple-products.csv`

To run with CSV:

```bash
ORDER_DATA_FILE=test-data/order-multiple-products.csv npm test
```

---

## Run Tests

```bash
npm test
```

Headed:

```bash
HEADED=true npm test
```

Debug:

```bash
npm run test:debug
```

---

## Reports

### Playwright HTML Report
After a run:

```bash
npm run report:html
```

### Allure
Playwright will generate `allure-results/` automatically.

To generate Allure HTML report, install Allure CLI (one-time). Options:
- Install via your OS package manager, OR
- Use an Allure distribution available in your environment

Then:

```bash
npm run report:allure:generate
npm run report:allure:open
```

---

## CI (GitHub Actions)
A sample workflow is included at `.github/workflows/playwright.yml`.

---

## Notes on Price Checks
The test validates:
- Each line total = unit price x quantity
- Cart subtotal = sum of item line totals
- Total = subtotal + shipping + tax
- Final order total (confirmation) matches cart total (within rounding tolerance)

---

## How to publish to GitHub
1. Create a new repo on GitHub (no secrets committed).
2. From this folder:

```bash
git init
git add .
git commit -m "Initial Playwright POM project"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

---

## Bonus Document
See: `docs/AI-accelerated-development.pdf` (and `.docx`)
