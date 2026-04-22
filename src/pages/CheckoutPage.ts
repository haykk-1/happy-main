import type { Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import type { GuestInfo } from "../utils/dataLoader";

export class CheckoutPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async checkoutAsGuestIfPrompted(): Promise<void> {
    // If redirected to login page for checkout, click "Checkout as Guest"
    const guestBtn = this.page.getByRole("button", { name: /checkout as guest/i });
    if (await guestBtn.isVisible().catch(() => false)) {
      await guestBtn.click();
    }
  }

  async fillBillingAddress(guest: GuestInfo): Promise<void> {
    // Billing Address step
    await this.page.locator("#BillingNewAddress_FirstName").fill(guest.firstName);
    await this.page.locator("#BillingNewAddress_LastName").fill(guest.lastName);

    const emailInput = this.page.locator("#BillingNewAddress_Email");
    if (await emailInput.isVisible().catch(() => false)) {
      await emailInput.fill(guest.email);
    }

    // Country select may require the exact visible text.
    const countrySelect = this.page.locator("#BillingNewAddress_CountryId");
    if (await countrySelect.isVisible().catch(() => false)) {
      await countrySelect.selectOption({ label: guest.country });
      // Wait a bit for any dynamic fields (like State) to appear after country selection
      await this.page.waitForTimeout(300);
    }

    // Handle State/Province field that may appear dynamically based on country
    const stateSelect = this.page.locator("#BillingNewAddress_StateProvinceId");
    if (await stateSelect.isVisible({ timeout: 1000 }).catch(() => false)) {
      // Select first available state option if none selected
      const selectedOption = await stateSelect.evaluate((el) => (el as HTMLSelectElement).value).catch(() => "");
      if (!selectedOption || selectedOption === "0" || selectedOption === "") {
        const options = await stateSelect.locator("option:not([value=''])").count();
        if (options > 0) {
          await stateSelect.selectOption({ index: 1 }); // Select first non-empty option
        }
      }
    }

    await this.page.locator("#BillingNewAddress_City").fill(guest.city);
    await this.page.locator("#BillingNewAddress_Address1").fill(guest.address1);
    await this.page.locator("#BillingNewAddress_ZipPostalCode").fill(guest.zip);
    await this.page.locator("#BillingNewAddress_PhoneNumber").fill(guest.phone);

    // Trigger blur event on last field to ensure validation runs
    await this.page.keyboard.press("Tab");
    await this.page.waitForTimeout(500);

    await this.clickContinue("Billing");
  }

  async clickContinue(step: "Billing" | "Shipping" | "ShippingMethod" | "PaymentMethod" | "PaymentInfo"): Promise<void> {
    // Try container-based selectors first (if they exist on the page)
    const containerSelectors = [
      `#${step.toLowerCase()}-buttons-container button[name='save']`,
      `#${step.toLowerCase()}-buttons-container button`
    ];

    // Try container selectors first
    for (const selector of containerSelectors) {
      const locator = this.page.locator(selector);
      const count = await locator.count();
      if (count > 0) {
        const isVisible = await locator.first().isVisible({ timeout: 1000 }).catch(() => false);
        if (isVisible) {
          await locator.first().click();
          return;
        }
      }
    }

    // Fallback: use role-based selector for Continue button
    // In checkout flows, typically only one Continue button is visible at a time
    const continueBtn = this.page.getByRole("button", { name: /continue/i }).first();
    // Wait for button to be visible
    await continueBtn.waitFor({ state: "visible" });
    
    // Wait for button to become enabled (form validation may take time)
    // Use Playwright's built-in enabled check - wait up to 10 seconds
    await continueBtn.waitFor({ state: "visible" });
    // Try clicking - Playwright will wait for enabled state automatically
    // But if it's taking too long, we'll explicitly wait
    try {
      await continueBtn.click({ timeout: 10000, force: false });
    } catch {
      // If click fails due to disabled state, wait a bit more and try again
      await this.page.waitForTimeout(1000);
      // Force a re-evaluation by checking enabled state again
      const isEnabled = await continueBtn.isEnabled({ timeout: 5000 }).catch(() => false);
      if (isEnabled) {
        await continueBtn.click();
      } else {
        // Last resort: wait a bit longer and force click if absolutely necessary
        await this.page.waitForTimeout(1000);
        await continueBtn.click({ force: true });
      }
    }
  }

  async continueShippingAddress(): Promise<void> {
    // Some flows show shipping address step with "Continue" only.
    await this.clickContinue("Shipping");
  }

  async chooseShippingMethodPreferGround(): Promise<void> {
    // Try to choose "Ground" if present; otherwise choose the first option.
    const ground = this.page.getByLabel(/ground/i);
    if (await ground.isVisible().catch(() => false)) {
      await ground.check();
    } else {
      const first = this.page.locator("input[name='shippingoption']").first();
      if (await first.isVisible().catch(() => false)) await first.check();
    }
    await this.clickContinue("ShippingMethod");
  }

  async choosePaymentMethodPreferCOD(): Promise<void> {
    // Prefer COD, else choose first available.
    const cod = this.page.getByLabel(/cash on delivery/i);
    if (await cod.isVisible().catch(() => false)) {
      await cod.check();
    } else {
      const first = this.page.locator("input[name='paymentmethod']").first();
      if (await first.isVisible().catch(() => false)) await first.check();
    }
    await this.clickContinue("PaymentMethod");
  }

  async continuePaymentInfo(): Promise<void> {
    await this.clickContinue("PaymentInfo");
  }

  async confirmOrder(): Promise<void> {
    // Try container-based selector first
    const containerBtn = this.page.locator("#confirm-order-buttons-container button").filter({ hasText: /confirm/i });
    const count = await containerBtn.count();
    
    let confirmBtn = null;
    if (count > 0) {
      const isVisible = await containerBtn.first().isVisible({ timeout: 1000 }).catch(() => false);
      if (isVisible) {
        confirmBtn = containerBtn.first();
      }
    }

    // Fallback: use role-based selector for Confirm button
    if (!confirmBtn) {
      confirmBtn = this.page.getByRole("button", { name: /confirm/i }).first();
    }

    await confirmBtn.waitFor({ state: "visible" });
    await confirmBtn.click();
  }
}
