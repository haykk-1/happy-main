import type { Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { parseCurrencyToNumber, toFixed2 } from "../utils/currency";

export type CartItem = {
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type CartTotals = {
  subTotal: number;
  shipping: number;
  tax: number;
  total: number;
};

export class CartPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.page.goto("/cart");
    await this.page.waitForLoadState("domcontentloaded");
  }

  async getItems(): Promise<CartItem[]> {
    const rows = this.page.locator("table.cart tbody tr");
    const count = await rows.count();
    const items: CartItem[] = [];

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      // Use specific selector for product name link (has class "product-name") to avoid matching "Edit" link
      const name = (await row.locator(".product a.product-name").innerText()).trim();
      const unitPriceText = (await row.locator(".unit-price").innerText()).trim();
      const qtyValue = await row.locator("input.qty-input").inputValue();
      const subTotalText = (await row.locator(".subtotal").innerText()).trim();

      const unitPrice = parseCurrencyToNumber(unitPriceText);
      const quantity = Number(qtyValue);
      const lineTotal = parseCurrencyToNumber(subTotalText);

      items.push({ name, unitPrice, quantity, lineTotal });
    }

    return items;
  }

  async getTotals(): Promise<CartTotals> {
    // Wait for cart page to load
    await this.page.waitForLoadState("domcontentloaded");
    // Wait for cart table to be visible as indicator that page is loaded
    await this.page.locator("table.cart").waitFor({ state: "visible" });

    // Helper to find value by label text in a table row
    const getValueByLabel = async (labelPattern: RegExp): Promise<string> => {
      // Try to find table row containing the label text - search in all tables
      const allTables = this.page.locator("table");
      const tableCount = await allTables.count();
      
      for (let t = 0; t < tableCount; t++) {
        const table = allTables.nth(t);
        const rows = table.locator("tr");
        const rowCount = await rows.count();
        
        for (let i = 0; i < rowCount; i++) {
          const row = rows.nth(i);
          const rowText = await row.innerText().catch(() => "");
          // Match label pattern (handles colons and spaces like "Sub-Total:", "Total:", etc.)
          if (labelPattern.test(rowText)) {
            // Get value from the last cell (typically contains the price/value)
            const cells = row.locator("td");
            const cellCount = await cells.count();
            if (cellCount >= 2) {
              // Get the second cell (first is label, second is value)
              const valueCell = cells.nth(1);
              const value = (await valueCell.innerText()).trim();
              // Check if value contains numbers and currency symbols
              if (value && (/\d/.test(value) || /\$/.test(value))) {
                return value;
              }
            }
            // Fallback: try last cell
            if (cellCount > 0) {
              const lastCell = cells.last();
              const value = (await lastCell.innerText()).trim();
              if (value && (/\d/.test(value) || /\$/.test(value))) {
                return value;
              }
            }
          }
        }
      }
      return "0";
    };

    // Helper to try direct selectors with timeout handling
    const trySelector = async (selector: string, fallback: () => Promise<string>): Promise<string> => {
      const locator = this.page.locator(selector);
      const count = await locator.count();
      if (count > 0) {
        try {
          return (await locator.first().innerText()).trim();
        } catch {
          return await fallback();
        }
      }
      return await fallback();
    };

    // Try direct selectors first, then fallback to label-based search
    // Labels on page: "Sub-Total:", "Shipping:", "Tax:", "Total:"
    const subTotalText = await trySelector(
      "#order-subtotal, .order-subtotal .value-summary, .order-subtotal .value, .cart-totals .subtotal",
      () => getValueByLabel(/^sub-total:/i)
    );

    const shippingText = await trySelector(
      "#shipping-cost, .shipping-cost .value-summary, .shipping-cost .value, .cart-totals .shipping",
      () => getValueByLabel(/^shipping:/i)
    );

    const taxText = await trySelector(
      "#tax-value, .tax-value .value-summary, .tax-value .value, .cart-totals .tax",
      () => getValueByLabel(/^tax:/i)
    );

    const totalText = await trySelector(
      "#order-total, .order-total .value-summary, .order-total .value, .cart-totals .total",
      () => getValueByLabel(/^total:/i)
    );

    return {
      subTotal: parseCurrencyToNumber(subTotalText),
      shipping: parseCurrencyToNumber(shippingText),
      tax: parseCurrencyToNumber(taxText),
      total: parseCurrencyToNumber(totalText)
    };
  }

  async acceptTermsIfPresent(): Promise<void> {
    const terms = this.page.locator("#termsofservice");
    if (await terms.isVisible().catch(() => false)) {
      if (!(await terms.isChecked())) await terms.check();
    }
  }

  async proceedToCheckout(): Promise<void> {
    await this.acceptTermsIfPresent();
    await this.page.getByRole("button", { name: /checkout/i }).click();
  }

  static computeExpectedTotals(items: CartItem[], totalsFromUI: CartTotals): CartTotals {
    const itemsSum = toFixed2(items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0));
    // Some sites compute subtotal from discounts; we compare against UI but also compute.
    return {
      subTotal: itemsSum,
      shipping: totalsFromUI.shipping,
      tax: totalsFromUI.tax,
      total: toFixed2(itemsSum + totalsFromUI.shipping + totalsFromUI.tax)
    };
  }
}
