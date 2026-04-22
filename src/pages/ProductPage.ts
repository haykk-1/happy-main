import type { Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class ProductPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async setQuantity(quantity: number): Promise<void> {
    // Quantity field may have dynamic id (addtocart_*_EnteredQuantity). Use name attribute fallback.
    const qty = this.page.locator("input[id*='EnteredQuantity'], input[name*='EnteredQuantity']").first();
    await qty.waitFor({ state: "visible" });
    await qty.fill(String(quantity));
  }

  async addToCart(): Promise<void> {
    // Use specific locator for product details page button (id pattern: add-to-cart-button-{id})
    // This avoids strict mode violation when multiple "Add to cart" buttons are visible
    await this.page.locator("input[id^='add-to-cart-button-']").click();
    // Wait for green bar notification; then it auto-hides.
    const notification = this.page.locator("#bar-notification");
    await notification.waitFor({ state: "visible" });
  }

  async openCartFromNotification(): Promise<void> {
    const notification = this.page.locator("#bar-notification");
    await notification.getByRole("link", { name: /shopping cart/i }).click();
  }
}
