import fs from "node:fs";
import path from "node:path";

export type ProductInput = { name: string; quantity: number };

export type GuestInfo = {
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  city: string;
  address1: string;
  zip: string;
  phone: string;
};

export type OrderData = {
  orderName: string;
  products: ProductInput[];
  guest: GuestInfo;
};

function readFile(filePath: string): string {
  const resolved = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
  return fs.readFileSync(resolved, { encoding: "utf-8" });
}

function loadFromJson(filePath: string): OrderData {
  const raw = readFile(filePath);
  const data = JSON.parse(raw) as OrderData;

  if (!data?.products?.length) throw new Error("Order data JSON must include products[]");
  return data;
}

function loadFromCsv(filePath: string): OrderData {
  const raw = readFile(filePath);
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("#"));

  // product_name,quantity
  const [header, ...rows] = lines;
  if (!header?.toLowerCase().includes("product")) {
    throw new Error("CSV must start with a header line: product_name,quantity");
  }

  const products: ProductInput[] = rows.map((row) => {
    const [name, qtyStr] = row.split(",").map((c) => c.trim());
    const quantity = Number(qtyStr);
    if (!name || !Number.isFinite(quantity) || quantity <= 0) {
      throw new Error(`Invalid CSV row: ${row}`);
    }
    return { name, quantity };
  });

  // Provide safe default guest info; can be overridden by JSON approach.
  return {
    orderName: "multiple-products-from-csv",
    products,
    guest: {
      firstName: "Test",
      lastName: "User",
      email: "test.user@example.com",
      country: "United States",
      city: "New York",
      address1: "123 Test Street",
      zip: "10001",
      phone: "+1 555 0100"
    }
  };
}

export function loadOrderData(): OrderData {
  const filePath = process.env.ORDER_DATA_FILE ?? "test-data/order-multiple-products.json";
  if (filePath.toLowerCase().endsWith(".csv")) return loadFromCsv(filePath);
  return loadFromJson(filePath);
}

export function withEnvOverridesGuest(order: OrderData): OrderData {
  // Allow overriding guest details via env for easy CI runs (still non-sensitive).
  const guest = { ...order.guest };
  guest.email = process.env.GUEST_EMAIL ?? guest.email;
  guest.firstName = process.env.GUEST_FIRST_NAME ?? guest.firstName;
  guest.lastName = process.env.GUEST_LAST_NAME ?? guest.lastName;
  guest.country = process.env.GUEST_COUNTRY ?? guest.country;
  guest.city = process.env.GUEST_CITY ?? guest.city;
  guest.address1 = process.env.GUEST_ADDRESS1 ?? guest.address1;
  guest.zip = process.env.GUEST_ZIP ?? guest.zip;
  guest.phone = process.env.GUEST_PHONE ?? guest.phone;

  return { ...order, guest };
}
