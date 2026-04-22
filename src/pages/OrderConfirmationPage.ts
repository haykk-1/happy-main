import type { Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { parseCurrencyToNumber } from "../utils/currency";

export class OrderConfirmationPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async waitForSuccess(): Promise<void> {
    await this.page.getByText(/your order has been successfully processed/i).waitFor({ state: "visible" });
  }

  async getOrderNumber(): Promise<string> {
    // Order number may be in various formats - try multiple selectors
    // Try class-based selector first
    const orderNumberEl = this.page.locator(".order-number");
    const count = await orderNumberEl.count();
    
    if (count > 0) {
      const isVisible = await orderNumberEl.first().isVisible({ timeout: 1000 }).catch(() => false);
      if (isVisible) {
        return (await orderNumberEl.first().innerText()).trim();
      }
    }

    // Fallback: find text containing "Order number:" and extract the number
    const orderText = this.page.getByText(/order number:/i);
    await orderText.waitFor({ state: "visible" });
    const fullText = (await orderText.innerText()).trim();
    // Extract number from text like "Order number: 2183135"
    const match = fullText.match(/(\d+)/);
    if (match && match[1]) {
      return match[1];
    }
    
    // Alternative: try to find in list items
    const listItem = this.page.locator("li").filter({ hasText: /order number:/i }).first();
    if (await listItem.count() > 0) {
      const text = (await listItem.innerText()).trim();
      const numMatch = text.match(/(\d+)/);
      if (numMatch && numMatch[1]) {
        return numMatch[1];
      }
    }

    throw new Error("Could not find order number on confirmation page");
  }

  async getTotalFromConfirmation(): Promise<number> {
    // Wait for order confirmation page to load
    await this.page.waitForLoadState("domcontentloaded");
    
    // Try direct selectors first
    const directSelectors = [
      ".order-total .value-summary",
      ".order-total .value",
      "#order-total .value-summary",
      "#order-total .value"
    ];

    for (const selector of directSelectors) {
      const locator = this.page.locator(selector).first();
      const count = await locator.count();
      if (count > 0) {
        const isVisible = await locator.isVisible({ timeout: 1000 }).catch(() => false);
        if (isVisible) {
          const txt = (await locator.innerText()).trim();
          if (txt && /\d/.test(txt)) {
            return parseCurrencyToNumber(txt);
          }
        }
      }
    }

    // Fallback: find Total row in tables or text containing "Total:"
    const allTables = this.page.locator("table");
    const tableCount = await allTables.count();
    
    for (let t = 0; t < tableCount; t++) {
      const table = allTables.nth(t);
      const rows = table.locator("tr");
      const rowCount = await rows.count();
      
      for (let i = 0; i < rowCount; i++) {
        const row = rows.nth(i);
        const rowText = await row.innerText().catch(() => "");
        if (/^total:/i.test(rowText)) {
          // Get value from the last cell
          const cells = row.locator("td");
          const cellCount = await cells.count();
          if (cellCount > 0) {
            const lastCell = cells.last();
            const value = (await lastCell.innerText()).trim();
            if (value && /\d/.test(value)) {
              return parseCurrencyToNumber(value);
            }
          }
        }
      }
    }

    // Try finding in order summary or details sections
    const orderDetailsLink = this.page.getByText(/order details/i);
    if (await orderDetailsLink.count() > 0) {
      // Navigate to order details page where total is displayed
      await orderDetailsLink.click();
      await this.page.waitForLoadState("domcontentloaded");
      
      // Now search for total on order details page
      const detailsSelectors = [
        ".order-total .value-summary",
        ".order-total .value",
        "table .order-total",
        "td:has-text('Total') + td"
      ];
      
      for (const selector of detailsSelectors) {
        const locator = this.page.locator(selector).first();
        const count = await locator.count();
        if (count > 0) {
          const txt = (await locator.innerText()).trim();
          if (txt && /\d/.test(txt)) {
            return parseCurrencyToNumber(txt);
          }
        }
      }
      
      // Search tables on order details page for Total row
      const detailsTables = this.page.locator("table");
      const dtCount = await detailsTables.count();
      for (let t = 0; t < dtCount; t++) {
        const table = detailsTables.nth(t);
        const rows = table.locator("tr");
        const rowCount = await rows.count();
        for (let i = 0; i < rowCount; i++) {
          const row = rows.nth(i);
          const rowText = await row.innerText().catch(() => "");
          if (/total:/i.test(rowText)) {
            const cells = row.locator("td");
            const cellCount = await cells.count();
            if (cellCount > 0) {
              const lastCell = cells.last();
              const value = (await lastCell.innerText()).trim();
              if (value && /\d/.test(value)) {
                return parseCurrencyToNumber(value);
              }
            }
          }
        }
      }
    }

    // Final fallback: search for any text containing "Total:" and extract number
    const totalText = this.page.getByText(/total:/i).first();
    if (await totalText.count() > 0) {
      const fullText = (await totalText.innerText()).trim();
      const match = fullText.match(/(\d+\.?\d*)/);
      if (match && match[1]) {
        return parseCurrencyToNumber(match[1]);
      }
    }

    throw new Error("Could not find total on order confirmation or order details page");
  }
}
