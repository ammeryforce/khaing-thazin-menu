import "server-only";

import { createHash } from "node:crypto";
import { menuItems } from "../menu-data";
import {
  maxItemQuantity,
  maxKitchenNoteLength,
  nextOrderStatus,
  orderStatuses,
  tableNumbers,
  type Order,
  type OrderLine,
  type OrderStatus,
} from "../ordering";
import { getDatabase, type SqlRow } from "./database";
import { RequestError } from "./http";

function toOrder(row: SqlRow): Order {
  return {
    id: Number(row.id),
    table: Number(row.table_number),
    items: JSON.parse(String(row.items_json)) as OrderLine[],
    note: String(row.note),
    total: Number(row.total),
    status: row.status as OrderStatus,
    createdAt: String(row.created_at),
    paidAt: row.paid_at as string | null,
  };
}

const guestKey = (token: string) => createHash("sha256").update(token).digest("hex");
const isWholeNumber = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;

export function getMenu() {
  const rows = getDatabase().prepare("SELECT item_id, price, available FROM menu_overrides").all();
  const overrides = new Map(rows.map((row) => [row.item_id, row]));

  return menuItems.map((item) => {
    const override = overrides.get(item.id);
    return {
      ...item,
      price: override ? Number(override.price) : item.price,
      available: override ? override.available === 1 : item.available !== false,
    };
  });
}

export function getCustomerOrders(token: string) {
  return getDatabase().prepare(`
    SELECT * FROM orders WHERE guest_key = ? ORDER BY id DESC LIMIT 20
  `).all(guestKey(token)).map(toOrder);
}

export function getWorkspaceOrders() {
  return getDatabase().prepare(`
    SELECT * FROM orders
    WHERE paid_at IS NULL
    OR id IN (SELECT id FROM orders WHERE paid_at IS NOT NULL ORDER BY id DESC LIMIT 100)
    ORDER BY id DESC
  `).all().map(toOrder);
}

function parseOrder(body: Record<string, unknown>) {
  const { items, table, note, requestId } = body;

  if (typeof table !== "number" || !tableNumbers.includes(table)) {
    throw new RequestError(400, "Choose a valid table number.");
  }
  if (typeof note !== "string" || note.length > maxKitchenNoteLength) {
    throw new RequestError(400, `Keep the kitchen note under ${maxKitchenNoteLength + 1} characters.`);
  }
  if (typeof requestId !== "string" || !/^[a-f0-9]{32}$/.test(requestId)) {
    throw new RequestError(400, "The order reference is invalid. Reload the menu and try again.");
  }
  if (!Array.isArray(items) || !items.length || items.length > menuItems.length) {
    throw new RequestError(400, "Add at least one dish to your order.");
  }

  const selectedItems = items.map((entry: unknown) => {
    if (!entry || typeof entry !== "object") {
      throw new RequestError(400, "An item in the order is invalid.");
    }
    const { itemId, quantity, unitPrice } = entry as Record<string, unknown>;
    if (!isWholeNumber(itemId, 1, Number.MAX_SAFE_INTEGER)
      || !isWholeNumber(quantity, 1, maxItemQuantity)
      || !isWholeNumber(unitPrice, 1, 100_000)) {
      throw new RequestError(400, "An item in the order is invalid.");
    }
    return { itemId, quantity, unitPrice };
  }).sort((a, b) => a.itemId - b.itemId);

  if (new Set(selectedItems.map((item) => item.itemId)).size !== selectedItems.length) {
    throw new RequestError(400, "Each dish should appear only once in the order.");
  }

  return { items: selectedItems, table, note: note.trim(), requestId };
}

export function placeOrder(body: Record<string, unknown>, token: string) {
  const { requestId, ...input } = parseOrder(body);
  const key = guestKey(token);
  const fingerprint = createHash("sha256").update(JSON.stringify(input)).digest("hex");

  const db = getDatabase();
  db.exec("BEGIN IMMEDIATE");
  try {
    const previous = db.prepare(`
      SELECT * FROM orders WHERE guest_key = ? AND request_id = ?
    `).get(key, requestId);

    if (previous) {
      if (previous.request_fingerprint !== fingerprint) {
        throw new RequestError(409, "This order reference was already used for a different cart.");
      }
      const order = toOrder(previous);
      db.exec("COMMIT");
      return { order, created: false };
    }

    const menu = new Map(getMenu().map((item) => [item.id, item]));
    const items = input.items.map(({ itemId, quantity, unitPrice }): OrderLine => {
      const item = menu.get(itemId);
      if (!item?.available) {
        throw new RequestError(409, `${item?.name ?? "A dish"} is no longer available. Review your cart and try again.`);
      }
      if (item.price !== unitPrice) {
        throw new RequestError(409, `The price of ${item.name} changed. Review your cart and try again.`);
      }
      return { itemId, name: item.name, quantity, unitPrice: item.price };
    });
    const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const row = db.prepare(`
      INSERT INTO orders (guest_key, request_id, request_fingerprint, table_number, items_json, note, total, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING *
    `).get(key, requestId, fingerprint, input.table, JSON.stringify(items), input.note, total, new Date().toISOString());

    if (!row) throw new Error("Order insert returned no row");
    const order = toOrder(row);
    db.exec("COMMIT");
    return { order, created: true };
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function updateOrder(body: Record<string, unknown>) {
  const { id, status, action } = body;
  if (!isWholeNumber(id, 1, Number.MAX_SAFE_INTEGER)) throw new RequestError(400, "Invalid order number.");

  const db = getDatabase();
  if (action === "payment") {
    const result = db.prepare(`
      UPDATE orders SET paid_at = ? WHERE id = ? AND status = 'Served' AND paid_at IS NULL
    `).run(new Date().toISOString(), id);
    if (!result.changes) throw new RequestError(409, "This order must be served and unpaid to record a payment.");
    return;
  }

  if (action !== "advance" || !orderStatuses.includes(status as OrderStatus)) {
    throw new RequestError(400, "Invalid order update.");
  }
  const nextStatus = nextOrderStatus[status as OrderStatus];
  if (!nextStatus) throw new RequestError(400, "This order has already been served.");

  const result = db.prepare("UPDATE orders SET status = ? WHERE id = ? AND status = ?")
    .run(nextStatus, id, status as OrderStatus);
  if (!result.changes) throw new RequestError(409, "This order changed on another screen. Review its current status.");
}

export function updateMenuItem(body: Record<string, unknown>) {
  const { id, price, available, previousPrice, previousAvailability } = body;
  if (!isWholeNumber(id, 1, Number.MAX_SAFE_INTEGER) || !isWholeNumber(price, 1, 100_000)
    || typeof available !== "boolean" || !isWholeNumber(previousPrice, 1, 100_000)
    || typeof previousAvailability !== "boolean") {
    throw new RequestError(400, "Enter a valid whole-baht price and availability.");
  }

  const item = menuItems.find((entry) => entry.id === id);
  if (!item) throw new RequestError(404, "Menu item not found.");

  const result = getDatabase().prepare(`
    INSERT INTO menu_overrides (item_id, price, available)
    SELECT ?, ?, ?
    WHERE EXISTS (SELECT 1 FROM menu_overrides WHERE item_id = ?)
       OR (? = ? AND ? = ?)
    ON CONFLICT (item_id) DO UPDATE SET price = excluded.price, available = excluded.available
    WHERE menu_overrides.price = ? AND menu_overrides.available = ?
  `).run(
    id, price, Number(available), id,
    item.price, previousPrice, Number(item.available !== false), Number(previousAvailability),
    previousPrice, Number(previousAvailability),
  );

  if (!result.changes) throw new RequestError(409, "This dish was edited elsewhere. Reopen it to see the latest values.");
}

export function getSalesSummary() {
  const rows = getDatabase().prepare(`
    SELECT date(paid_at, '+7 hours') AS day, COUNT(*) AS payments, SUM(total) AS revenue
    FROM orders
    WHERE date(paid_at, '+7 hours') >= date('now', '+7 hours', '-6 days')
    GROUP BY day
    ORDER BY day DESC
  `).all();

  return rows.map((row) => ({
    day: String(row.day),
    payments: Number(row.payments),
    revenue: Number(row.revenue),
  }));
}
