"use client";

import { useRef, useState } from "react";
import { Brand } from "../components/brand";
import { ArrowIcon, CartIcon, MinusIcon, PlusIcon, SearchIcon } from "../components/icons";
import { requestJson, useLiveData } from "../lib/client-data";
import { categories, formatBaht, type MenuItem } from "../lib/menu-data";
import {
  maxItemQuantity, maxKitchenNoteLength, orderLabel, orderStatuses, orderTime,
  tableLabel, tableNumbers, type Order,
} from "../lib/ordering";

type Cart = Record<number, { quantity: number; unitPrice: number }>;
type OrderingData = { menu: MenuItem[]; orders: Order[] };

const inputStyle = "w-full rounded-xl border border-[#183b2a]/15 bg-[#fffdf8] px-3 py-2.5 text-sm text-[#183b2a]";
const primaryButton = "inline-flex items-center justify-center gap-2 rounded-xl bg-[#183b2a] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#2f5842] disabled:opacity-50";

function Quantity({ name, quantity, onChange, disabled = false, canAdd = true }: {
  name: string;
  quantity: number;
  onChange: (delta: number) => void;
  disabled?: boolean;
  canAdd?: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1 rounded-full bg-[#edf1eb] p-1">
      <button
        type="button" aria-label={`Remove one ${name}`} onClick={() => onChange(-1)}
        disabled={disabled} className="grid size-9 place-items-center rounded-full bg-white disabled:opacity-50"
      >
        <MinusIcon size={15} aria-hidden="true" />
      </button>
      <span className="w-5 text-center text-sm font-bold">{quantity}</span>
      <button
        type="button" aria-label={`Add another ${name}`} onClick={() => onChange(1)}
        disabled={disabled || !canAdd || quantity >= maxItemQuantity}
        className="grid size-9 place-items-center rounded-full bg-[#183b2a] text-white disabled:opacity-40"
      >
        <PlusIcon size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

function OrderStatus({ order }: { order: Order }) {
  const currentStep = orderStatuses.indexOf(order.status);
  return (
    <article className="rounded-2xl border border-[#183b2a]/10 bg-[#fffdf8] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold">{orderLabel(order.id)} <span className="font-normal text-[#56685c]">· {tableLabel(order.table)}</span></h3>
          <p className="mt-1 text-xs text-[#56685c]">{orderTime(order.createdAt)}</p>
        </div>
        <span className="rounded-full bg-[#e4eee5] px-3 py-1 text-xs font-bold text-[#244b34]">{order.status}</span>
      </div>
      <ol className="mt-4 grid grid-cols-4 gap-1 text-center text-[10px] sm:text-xs" aria-label="Order progress">
        {orderStatuses.map((status, index) => (
          <li key={status} aria-current={index === currentStep ? "step" : undefined}>
            <span aria-hidden="true" className={`mb-1.5 block h-1.5 rounded-full ${index <= currentStep ? "bg-[#35654a]" : "bg-[#e5e8df]"}`} />
            <span className={index <= currentStep ? "font-bold" : "text-[#58675e]"}>{status}</span>
          </li>
        ))}
      </ol>
      <div className="mt-4 border-t border-[#183b2a]/10 pt-3 text-sm">
        <p className="break-words text-[#56685c]">
          {order.items.map((item) => `${item.quantity} × ${item.name}`).join(" · ")}
        </p>
        {order.note && <p className="mt-2 break-words text-xs text-[#56685c]">Kitchen note: {order.note}</p>}
        <p className="mt-2 font-bold">{formatBaht(order.total)} · {order.paidAt ? "Paid" : "Pay at the restaurant"}</p>
      </div>
    </article>
  );
}

export default function MenuPage() {
  const { data, error, refresh } = useLiveData<OrderingData>("/api/ordering");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Cart>({});
  const [selectedTable, setSelectedTable] = useState<number>();
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [justPlaced, setJustPlaced] = useState<Order>();
  const orderRequest = useRef<{ body: string; id: string }>(null);
  const sending = useRef(false);

  const tableFromLink = data ? Number(new URLSearchParams(window.location.search).get("table")) : 0;
  const table = selectedTable ?? (tableNumbers.includes(tableFromLink) ? tableFromLink : 0);
  const menu = data?.menu ?? [];
  const query = search.trim().toLowerCase();
  const filtered = menu.filter((item) =>
    (category === "All" || item.category === category)
    && [item.name, item.burmese, item.description].some((value) => value.toLowerCase().includes(query)),
  );
  const cartItems = menu.filter((item) => cart[item.id]);
  const itemCount = cartItems.reduce((sum, item) => sum + cart[item.id].quantity, 0);
  const total = cartItems.reduce((sum, item) => sum + cart[item.id].unitPrice * cart[item.id].quantity, 0);
  const soldOut = cartItems.some((item) => !item.available);
  const priceChanged = cartItems.some((item) => item.price !== cart[item.id].unitPrice);
  const recentOrders = data?.orders ?? [];
  const orders = justPlaced && !recentOrders.some((order) => order.id === justPlaced.id)
    ? [justPlaced, ...recentOrders]
    : recentOrders;

  function changeQuantity(item: MenuItem, delta: number) {
    setSubmitError("");
    setCart((current) => {
      const quantity = Math.min(maxItemQuantity, (current[item.id]?.quantity ?? 0) + delta);
      const next = { ...current };
      if (quantity <= 0) delete next[item.id];
      else next[item.id] = { quantity, unitPrice: current[item.id]?.unitPrice ?? item.price };
      return next;
    });
  }

  function acceptPrices() {
    setCart(Object.fromEntries(cartItems.map((item) => [
      item.id, { quantity: cart[item.id].quantity, unitPrice: item.price },
    ])));
    setSubmitError("");
  }

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || !table || !itemCount || soldOut || priceChanged || !data) return;

    const input = {
      items: cartItems.map(({ id }) => ({ itemId: id, ...cart[id] })),
      table,
      note: note.trim(),
    };
    const body = JSON.stringify(input);
    if (orderRequest.current?.body !== body) {
      const bytes = crypto.getRandomValues(new Uint8Array(16));
      const id = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
      orderRequest.current = { body, id };
    }

    sending.current = true;
    setSubmitting(true);
    setSubmitError("");
    try {
      const { order } = await requestJson<{ order: Order }>("/api/ordering", {
        method: "POST",
        body: JSON.stringify({ ...input, requestId: orderRequest.current.id }),
      });
      setJustPlaced(order);
      setCart({});
      setNote("");
      orderRequest.current = null;
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : "Could not send your order. Please try again.");
    } finally {
      refresh();
      setSubmitting(false);
      sending.current = false;
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f1e8] text-[#183b2a]">
      <header className="sticky top-0 z-20 border-b border-[#183b2a]/10 bg-[#fffdf8]/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
          <Brand compact />
          <nav className="flex shrink-0 items-center gap-2 text-xs font-bold sm:gap-4" aria-label="Order navigation">
            <a href="#orders" className="px-2 py-3 hover:underline">Track orders</a>
            <a href="#cart" className="flex items-center gap-1.5 rounded-full bg-[#183b2a] px-3 py-2.5 text-white sm:px-4">
              <CartIcon size={16} aria-hidden="true" /> Cart{itemCount > 0 && ` (${itemCount})`}
            </a>
          </nav>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:py-9">
        <section aria-labelledby="menu-heading" className="min-w-0">
          <div className="overflow-hidden rounded-3xl bg-[#183b2a] px-6 py-8 text-white sm:px-8 sm:py-10">
            <h1 id="menu-heading" className="font-serif text-4xl tracking-tight sm:text-5xl">Order from your table</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-[#e5ece4]">
              Pick your dishes, add a kitchen note if you need one, and pay at the restaurant.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold tracking-tight">The menu</h2>
            <div className="relative w-full sm:w-60">
              <SearchIcon size={17} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-[#58675e]" />
              <label htmlFor="menu-search" className="sr-only">Search dishes</label>
              <input
                id="menu-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)}
                className={`${inputStyle} pl-9`} placeholder="Search English or Burmese"
              />
            </div>
          </div>

          <div className="hide-scrollbar mt-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Menu categories">
            {categories.map((name) => (
              <button
                key={name} type="button" onClick={() => setCategory(name)} aria-pressed={category === name}
                className={`shrink-0 rounded-full border border-[#183b2a]/15 px-4 py-2.5 text-xs font-bold ${category === name ? "bg-[#183b2a] text-white" : "bg-[#fffdf8]"}`}
              >
                {name === "All" ? "All dishes" : name}
              </button>
            ))}
          </div>

          {error && <p role="status" className="mt-3 rounded-xl bg-[#f1e2cb] p-3 text-sm text-[#684727]">{error.message} <button type="button" className="font-bold underline" onClick={refresh}>Retry</button></p>}
          {!data && !error && <p className="mt-5 text-sm" role="status">Loading the menu…</p>}
          {data && !filtered.length && <p className="mt-5 rounded-2xl bg-[#fffdf8] p-6 text-sm">No dishes match your search.</p>}

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <article key={item.id} className="flex flex-col rounded-2xl border border-[#183b2a]/10 bg-[#fffdf8] p-4">
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#efe5d4] text-2xl">{item.emoji}</span>
                  <div>
                    <h3 className="font-bold leading-tight">{item.name}</h3>
                    <p lang="my" className="mt-1 text-xs text-[#56685c]">{item.burmese}</p>
                  </div>
                </div>
                <p className="my-3 flex-1 text-sm leading-5 text-[#56685c]">{item.description}</p>
                <div className="flex min-h-12 items-center justify-between gap-2 border-t border-[#183b2a]/10 pt-2">
                  <span className="font-bold">{formatBaht(item.price)}</span>
                  {!item.available ? (
                    <span className="text-xs font-bold text-[#8b4435]">Sold out</span>
                  ) : cart[item.id] ? (
                    <Quantity name={item.name} quantity={cart[item.id].quantity} onChange={(delta) => changeQuantity(item, delta)} disabled={submitting} />
                  ) : (
                    <button type="button" aria-label={`Add ${item.name}`} disabled={submitting} className={primaryButton} onClick={() => changeQuantity(item, 1)}>
                      <PlusIcon size={15} aria-hidden="true" /> Add
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto">
          <form id="cart" onSubmit={placeOrder} className="scroll-mt-20 rounded-3xl border border-[#183b2a]/10 bg-[#fffdf8] p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-xl font-bold"><CartIcon size={20} aria-hidden="true" /> Your cart</h2>
            <label htmlFor="table" className="mt-4 block text-sm font-bold">Table number</label>
            <select id="table" value={table || ""} onChange={(event) => setSelectedTable(Number(event.target.value))}
              required disabled={submitting} className={`${inputStyle} mt-1.5`}>
              <option value="">Select your table</option>
              {tableNumbers.map((number) => <option key={number} value={number}>{tableLabel(number)}</option>)}
            </select>

            {cartItems.length === 0 ? (
              <p className="mt-5 rounded-xl bg-[#f4efe6] p-4 text-sm text-[#56685c]">Add a dish from the menu to get started.</p>
            ) : (
              <>
                <ul className="mt-4 divide-y divide-[#183b2a]/10">
                  {cartItems.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                      <div>
                        <p className="text-sm font-bold">{item.name}</p>
                        <p className="mt-1 text-xs text-[#56685c]">
                          {item.available ? `${formatBaht(cart[item.id].unitPrice)} each` : "Sold out · remove to continue"}
                        </p>
                      </div>
                      <Quantity name={item.name} quantity={cart[item.id].quantity} onChange={(delta) => changeQuantity(item, delta)}
                        disabled={submitting} canAdd={item.available} />
                    </li>
                  ))}
                </ul>
                {priceChanged && (
                  <div role="status" className="rounded-xl bg-[#f1e2cb] p-3 text-sm text-[#684727]">
                    Menu prices have changed.
                    <button type="button" onClick={acceptPrices} className="ml-2 font-bold underline">Update cart prices</button>
                  </div>
                )}
                <label htmlFor="kitchen-note" className="mt-4 block text-sm font-bold">Kitchen note <span className="font-normal text-[#56685c]">(optional)</span></label>
                <textarea id="kitchen-note" rows={2} maxLength={maxKitchenNoteLength} value={note} disabled={submitting}
                  onChange={(event) => setNote(event.target.value)} placeholder="For example, less sweet"
                  className={`${inputStyle} mt-1.5`} />
                <p className="my-4 flex justify-between border-t border-[#183b2a]/10 pt-3 font-bold">
                  <span>Total</span><span>{formatBaht(total)}</span>
                </p>
                <button type="submit" disabled={submitting || soldOut || priceChanged} className={`${primaryButton} w-full`}>
                  {submitting ? "Sending order…" : "Place order"} <ArrowIcon size={16} aria-hidden="true" />
                </button>
              </>
            )}
            {submitError && <p role="alert" className="mt-3 text-sm text-[#8b4435]">{submitError}</p>}
            {justPlaced && (
              <p role="status" className="mt-4 rounded-xl bg-[#e4eee5] p-3 text-sm">
                Order {orderLabel(justPlaced.id)} sent. <a href="#orders" className="font-bold underline">Track it below.</a>
              </p>
            )}
          </form>

          <section id="orders" aria-labelledby="orders-heading" className="scroll-mt-20">
            <h2 id="orders-heading" className="mb-3 text-xl font-bold">Your orders</h2>
            {orders.length === 0 ? (
              <p className="rounded-2xl border border-[#183b2a]/10 bg-[#fffdf8] p-4 text-sm text-[#56685c]">
                {data ? "Orders placed in this browser will appear here." : "Waiting for your order history…"}
              </p>
            ) : <div className="space-y-3" aria-live="polite">{orders.map((order) => <OrderStatus key={order.id} order={order} />)}</div>}
          </section>
        </aside>
      </div>
    </main>
  );
}
