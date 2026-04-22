import { test, expect } from "@playwright/test";
import { HomePage } from "../src/pages/HomePage";
import { SearchResultsPage } from "../src/pages/SearchResultsPage";
import { ProductPage } from "../src/pages/ProductPage";
import { CartPage } from "../src/pages/CartPage";
import { CheckoutPage } from "../src/pages/CheckoutPage";
import { OrderConfirmationPage } from "../src/pages/OrderConfirmationPage";
import { loadOrderData, withEnvOverridesGuest } from "../src/utils/dataLoader";
import { toFixed2 } from "../src/utils/currency";

test.describe("Demo Web Shop - Place order with multiple products (price checks)", () => {
  test("should place an order with multiple products and validate price calculations", async ({ page }, testInfo) => {
    const order = withEnvOverridesGuest(loadOrderData());

    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const product = new ProductPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);
    const confirm = new OrderConfirmationPage(page);

    await test.step("Open home page", async () => {
      await home.open();
      await expect(page).toHaveTitle(/Demo Web Shop/i);
    });

    await test.step("Add multiple products to cart", async () => {
      for (const p of order.products) {
        await home.search(p.name);
        await results.openProductByName(p.name);
        await product.setQuantity(p.quantity);
        await product.addToCart();
        // back to home for next search
        await page.goto("/");
      }
    });

    await test.step("Open cart and validate line totals and subtotal calculations", async () => {
      await cart.open();

      const items = await cart.getItems();
      expect(items.length).toBeGreaterThanOrEqual(order.products.length);

      // Validate each product requested is present with correct qty and line total math
      for (const requested of order.products) {
        const match = items.find((i) => i.name.toLowerCase().includes(requested.name.toLowerCase()));
        expect(match, `Cart should contain product: ${requested.name}`).toBeTruthy();
        expect(match!.quantity, `Quantity mismatch for ${requested.name}`).toBe(requested.quantity);

        const expectedLineTotal = toFixed2(match!.unitPrice * match!.quantity);
        expect(toFixed2(match!.lineTotal), `Line total mismatch for ${requested.name}`).toBe(expectedLineTotal);
      }

      const totalsUI = await cart.getTotals();
      const expected = CartPage.computeExpectedTotals(items, totalsUI);

      // Subtotal & total validations
      expect(toFixed2(totalsUI.subTotal)).toBe(expected.subTotal);
      expect(toFixed2(totalsUI.total)).toBe(expected.total);

      // Attach some debugging info to reports
      await testInfo.attach("cart-items.json", {
        body: Buffer.from(JSON.stringify(items, null, 2)),
        contentType: "application/json"
      });
      await testInfo.attach("cart-totals.json", {
        body: Buffer.from(JSON.stringify({ ui: totalsUI, expected }, null, 2)),
        contentType: "application/json"
      });
    });

    let totalBeforeCheckout = 0;

    await test.step("Proceed to checkout", async () => {
      const totalsUI = await cart.getTotals();
      totalBeforeCheckout = totalsUI.total;

      await cart.proceedToCheckout();
      await checkout.checkoutAsGuestIfPrompted();
    });

    await test.step("Complete checkout (guest)", async () => {
      await checkout.fillBillingAddress(order.guest);
      await checkout.continueShippingAddress();
      await checkout.chooseShippingMethodPreferGround();
      await checkout.choosePaymentMethodPreferCOD();
      await checkout.continuePaymentInfo();
      await checkout.confirmOrder();
    });

    await test.step("Verify order confirmation and totals", async () => {
      await confirm.waitForSuccess();
      const orderNo = await confirm.getOrderNumber();

      // Total on confirmation should match cart total (within 0.01 to allow rounding)
      const totalAfter = await confirm.getTotalFromConfirmation();
      expect(Math.abs(toFixed2(totalAfter) - toFixed2(totalBeforeCheckout))).toBeLessThanOrEqual(0.01);

      await testInfo.attach("order-number.txt", {
        body: Buffer.from(orderNo),
        contentType: "text/plain"
      });
    });
  });
});
