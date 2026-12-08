export const tableNumbers = Array.from({ length: 12 }, (_, index) => index + 1);
export const maxItemQuantity = 20;
export const maxKitchenNoteLength = 300;

export const orderStatuses = ["Pending", "Preparing", "Ready", "Served"] as const;
export type OrderStatus = (typeof orderStatuses)[number];
export type WorkspaceRole = "staff" | "admin";

export const nextOrderStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  Pending: "Preparing",
  Preparing: "Ready",
  Ready: "Served",
};

export type OrderLine = {
  itemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
};

export type Order = {
  id: number;
  table: number;
  items: OrderLine[];
  note: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  paidAt: string | null;
};

export const tableLabel = (table: number) => `Table ${String(table).padStart(2, "0")}`;
export const orderLabel = (id: number) => `#KT-${String(id).padStart(4, "0")}`;

const dateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Bangkok",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export const orderTime = (date: string) => dateTime.format(new Date(date));
