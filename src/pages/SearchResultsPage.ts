import type { Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class SearchResultsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async openProductByName(productName: string): Promise<void> {
    // Prefer exact match, but allow partial if site renders slightly different casing
    const productLink = this.page
      .locator(".product-title a")
      .filter({ hasText: productName })
      .first();

    await productLink.waitFor({ state: "visible" });
    await productLink.click();
  }
}
