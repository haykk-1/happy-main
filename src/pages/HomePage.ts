import type { Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class HomePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async open(): Promise<void> {
    await this.page.goto("/");
    await this.page.waitForLoadState("domcontentloaded");
  }

  async search(productName: string): Promise<void> {
    const searchBox = this.page.locator("#small-searchterms");
    await searchBox.fill(productName);
    await this.page.getByRole("button", { name: "Search" }).click();
  }

  async openCart(): Promise<void> {
    await this.page.getByRole("link", { name: /Shopping cart/i }).click();
  }
}
