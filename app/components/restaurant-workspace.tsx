"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { ApiError, requestJson, useLiveData } from "../lib/client-data";
import { formatBaht, type MenuItem } from "../lib/menu-data";
import {
  orderLabel, orderTime, tableLabel, tableNumbers,
  type Order, type OrderStatus, type WorkspaceRole,
} from "../lib/ordering";
import { Brand } from "./brand";
import { ArrowIcon, NavIcon } from "./icons";

type Sale = { day: string; payments: number; revenue: number };
type WorkspaceData = { role: WorkspaceRole; orders: Order[]; menu: MenuItem[]; sales: Sale[] };
type View = "orders" | "menu" | "tables" | "reports";
type Update =
  | { action: "advance"; id: number; status: OrderStatus }
  | { action: "payment"; id: number }
  | { action: "menu"; id: number; price: number; available: boolean; previousPrice: number; previousAvailability: boolean };

const adminViews: { id: View; name: string }[] = [
  { id: "orders", name: "Orders" },
  { id: "menu", name: "Menu" },
  { id: "tables", name: "Tables" },
  { id: "reports", name: "Sales" },
];

const columns = [
  { status: "Pending", title: "New orders", action: "Start preparing", dot: "bg-[#a96a28]" },
  { status: "Preparing", title: "In the kitchen", action: "Mark ready", dot: "bg-[#688d67]" },
  { status: "Ready", title: "Ready to serve", action: "Mark served", dot: "bg-[#35654a]" },
] as const;

const cardStyle = "rounded-2xl border border-[#183b2a]/10 bg-[#fffdf8] p-4";
const buttonStyle = "inline-flex items-center justify-center gap-2 rounded-xl bg-[#183b2a] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#2f5842] disabled:opacity-50";
const inputStyle = "w-full rounded-xl border border-[#183b2a]/15 bg-[#fffdf8] px-3 py-2.5 text-sm";

function SignIn({ area, onSignIn, notice }: { area: WorkspaceRole; onSignIn: () => void; notice?: string }) {
  const title = area === "admin" ? "Admin" : "Staff";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");

    try {
      await requestJson("/api/workspace/session", {
        method: "POST",
        body: JSON.stringify({ role: area, password }),
      });
      setPassword("");
      onSignIn();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign-in failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f1e8] p-5 text-[#183b2a]">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border border-[#183b2a]/10 bg-[#fffdf8] p-7 shadow-sm sm:p-9">
        <Brand compact />
        <h1 className="mt-7 font-serif text-4xl tracking-tight">{title} sign-in</h1>
        <p className="mt-2 text-sm text-[#56685c]">{notice ?? "Sign in to the Khaing Thazin workspace."}</p>
        <label htmlFor="workspace-password" className="mt-6 block text-sm font-bold">Workspace password</label>
        <input id="workspace-password" type="password" required autoComplete="current-password" maxLength={256}
          className={`${inputStyle} mt-2`} value={password} onChange={(event) => setPassword(event.target.value)} />
        {error && <p role="alert" className="mt-3 text-sm text-[#8b4435]">{error}</p>}
        <button type="submit" className={`${buttonStyle} mt-5 w-full`} disabled={busy}>
          {busy ? "Signing in…" : "Sign in"} <ArrowIcon size={16} aria-hidden="true" />
        </button>
        <Link href="/" className="mt-5 inline-block text-sm font-bold underline underline-offset-4">Back to customer site</Link>
      </form>
    </main>
  );
}

function OrderCard({ order, action, busy, onAction }: {
  order: Order;
  action?: string;
  busy: boolean;
  onAction?: () => void;
}) {
  return (
    <article className={cardStyle}>
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <h3 className="font-bold">{tableLabel(order.table)}</h3>
        <span className="text-xs font-semibold text-[#56685c]">{orderLabel(order.id)}</span>
      </div>
      <p className="mt-1 text-xs text-[#56685c]">{orderTime(order.createdAt)}</p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {order.items.map((item) => (
          <li key={item.itemId} className="flex items-baseline gap-2">
            <span className="shrink-0 font-bold">{item.quantity} ×</span> {item.name}
          </li>
        ))}
      </ul>
      {order.note && (
        <div className="mt-3 rounded-xl bg-[#f1eadf] p-3 text-sm">
          <p className="text-xs font-bold">Kitchen note</p>
          <p className="mt-1 whitespace-pre-wrap break-words">{order.note}</p>
        </div>
      )}
      <p className="mt-4 border-t border-[#183b2a]/10 pt-3 text-sm font-bold">
        {formatBaht(order.total)}{order.paidAt && <span className="ml-2 text-xs text-[#35654a]">Paid</span>}
      </p>
      {action && (
        <button type="button" className={`${buttonStyle} mt-3 w-full`} disabled={busy} onClick={onAction}
          aria-label={`${action} ${orderLabel(order.id)}`}>
          {action}
        </button>
      )}
    </article>
  );
}

function OrderBoard({ orders, busy, update }: {
  orders: Order[];
  busy: boolean;
  update: (input: Update) => Promise<void>;
}) {
  const [showPaid, setShowPaid] = useState(false);
  const unpaid = orders.filter((order) => order.status === "Served" && !order.paidAt);
  const paid = orders.filter((order) => order.paidAt);

  return (
    <div className="space-y-8">
      <div className="grid items-start gap-4 xl:grid-cols-3">
        {columns.map((column) => {
          const list = orders.filter((order) => order.status === column.status);
          return (
            <section key={column.status} className="rounded-2xl border border-[#183b2a]/10 bg-[#ece8df] p-3">
              <h2 className="mb-3 flex items-center gap-2 px-1 text-sm font-bold">
                <span aria-hidden="true" className={`size-2 rounded-full ${column.dot}`} /> {column.title}
                <span className="ml-auto min-w-6 rounded-full bg-[#fffdf8] px-2 py-1 text-center text-xs">{list.length}</span>
              </h2>
              <div className="space-y-3">
                {list.map((order) => (
                  <OrderCard key={order.id} order={order} action={column.action} busy={busy}
                    onAction={() => void update({ action: "advance", id: order.id, status: column.status })} />
                ))}
                {!list.length && <p className="rounded-xl border border-dashed border-[#183b2a]/20 p-5 text-sm text-[#56685c]">No orders here.</p>}
              </div>
            </section>
          );
        })}
      </div>
      <section aria-labelledby="awaiting-payment">
        <h2 id="awaiting-payment" className="text-xl font-bold">Awaiting payment</h2>
        <p className="mt-1 text-sm text-[#56685c]">Record payment after it has been collected at the restaurant.</p>
        {unpaid.length ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {unpaid.map((order) => (
              <OrderCard key={order.id} order={order} action="Record payment" busy={busy}
                onAction={() => void update({ action: "payment", id: order.id })} />
            ))}
          </div>
        ) : <p className="mt-3 text-sm text-[#56685c]">No served orders are awaiting payment.</p>}
      </section>
      <section>
        <button type="button" className="text-sm font-bold underline underline-offset-4" aria-expanded={showPaid}
          onClick={() => setShowPaid(!showPaid)}>
          {showPaid ? "Hide" : "Show"} recent paid orders ({paid.length})
        </button>
        {showPaid && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {paid.map((order) => <OrderCard key={order.id} order={order} busy={busy} />)}
            {!paid.length && <p className="text-sm text-[#56685c]">No payments recorded yet.</p>}
          </div>
        )}
      </section>
    </div>
  );
}

function EditDish({ item, onClose, onSave, busy }: {
  item: MenuItem;
  onClose: () => void;
  onSave: (input: Update) => Promise<void>;
  busy: boolean;
}) {
  const [price, setPrice] = useState(String(item.price));
  const [available, setAvailable] = useState(item.available !== false);

  return (
    <form className={`${cardStyle} border-[#183b2a]/35`} onSubmit={async (event) => {
      event.preventDefault();
      try {
        await onSave({
          action: "menu", id: item.id, price: Number(price), available,
          previousPrice: item.price, previousAvailability: item.available !== false,
        });
        onClose();
      } catch {
        // The workspace displays mutation errors at the top of the page.
      }
    }}>
      <h3 className="font-bold">{item.name}</h3>
      <label htmlFor={`price-${item.id}`} className="mt-3 block text-sm font-bold">Price (฿)</label>
      <input id={`price-${item.id}`} type="number" min={1} max={100_000} step={1} required value={price}
        onChange={(event) => setPrice(event.target.value)} className={`${inputStyle} mt-1`} disabled={busy} />
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)} disabled={busy} />
        Available to order
      </label>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="submit" className={buttonStyle} disabled={busy}>Save dish</button>
        <button type="button" className="px-2 text-sm font-bold underline" onClick={onClose} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

function MenuManager({ menu, busy, update }: { menu: MenuItem[]; busy: boolean; update: (input: Update) => Promise<void> }) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<MenuItem>();
  const items = menu.filter((item) =>
    [item.name, item.burmese, item.category].some((value) => value.toLowerCase().includes(query.trim().toLowerCase())),
  );

  return (
    <>
      <label htmlFor="admin-menu-search" className="sr-only">Search menu items</label>
      <input id="admin-menu-search" type="search" placeholder="Search menu items" value={query}
        onChange={(event) => setQuery(event.target.value)} className={`${inputStyle} max-w-sm`} />
      <div className="mt-4 grid items-start gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => editing?.id === item.id ? (
          <EditDish key={item.id} item={editing} onClose={() => setEditing(undefined)} onSave={update} busy={busy} />
        ) : (
          <article key={item.id} className={cardStyle}>
            <div className="flex items-start gap-3">
              <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#eee5d7] text-2xl">{item.emoji}</span>
              <div>
                <h3 className="font-bold">{item.name}</h3>
                <p lang="my" className="mt-1 text-xs text-[#56685c]">{item.burmese}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#183b2a]/10 pt-3 text-sm">
              <p><strong>{formatBaht(item.price)}</strong><span className="ml-2 text-xs text-[#56685c]">{item.available ? "Available" : "Sold out"}</span></p>
              <button type="button" onClick={() => setEditing(item)} className="px-2 py-1 font-bold underline"
                aria-label={`Edit ${item.name}`}>Edit</button>
            </div>
          </article>
        ))}
        {!items.length && <p className="text-sm text-[#56685c]">No dishes match your search.</p>}
      </div>
    </>
  );
}

function TableLinks({ orders }: { orders: Order[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {tableNumbers.map((table) => {
        const count = orders.filter((order) => order.table === table && !order.paidAt).length;
        return (
          <article key={table} className={cardStyle}>
            <h2 className="font-bold">{tableLabel(table)}</h2>
            <p className="mt-1 text-sm text-[#56685c]">{count} open {count === 1 ? "order" : "orders"}</p>
            <Link href={`/menu?table=${table}`} className="mt-3 inline-block text-sm font-bold underline underline-offset-4">
              Open table menu
            </Link>
          </article>
        );
      })}
    </div>
  );
}

function Sales({ sales }: { sales: Sale[] }) {
  const revenue = sales.reduce((sum, day) => sum + day.revenue, 0);
  const payments = sales.reduce((sum, day) => sum + day.payments, 0);

  return (
    <section className={cardStyle}>
      <h2 className="font-bold">Last 7 days</h2>
      <p className="mt-2 font-serif text-4xl">{formatBaht(revenue)}</p>
      <p className="mt-2 text-sm text-[#56685c]">{payments} recorded {payments === 1 ? "payment" : "payments"} · Bangkok time</p>
      {sales.length > 0 && (
        <table className="mt-5 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#183b2a]/15"><th className="pb-2" scope="col">Date</th><th className="pb-2" scope="col">Payments</th><th className="pb-2 text-right" scope="col">Revenue</th></tr>
          </thead>
          <tbody>
            {sales.map((day) => (
              <tr key={day.day} className="border-b border-[#183b2a]/10">
                <th className="py-3 font-medium" scope="row">{day.day}</th>
                <td>{day.payments}</td>
                <td className="text-right font-bold">{formatBaht(day.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

const viewDescription: Record<View, string> = {
  orders: "Review incoming orders, move them through the kitchen, and record payment.",
  menu: "Update prices and availability on the customer menu.",
  tables: "Open a customer menu with the table number already selected.",
  reports: "Track payments collected at the restaurant.",
};

export function RestaurantWorkspace({ area }: { area: WorkspaceRole }) {
  const { data, error, refresh, clear } = useLiveData<WorkspaceData>(`/api/workspace?view=${area}`);
  const [view, setView] = useState<View>("orders");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const updating = useRef(false);

  async function update(input: Update) {
    if (updating.current) return;
    updating.current = true;
    setBusy(true);
    setActionError("");
    setNotice("");
    try {
      await requestJson("/api/workspace", { method: "PATCH", body: JSON.stringify(input) });
      setNotice(input.action === "payment" ? "Payment recorded." : input.action === "menu" ? "Menu updated." : "Order updated.");
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "The update failed. Try again.");
      if (cause instanceof ApiError && cause.status === 401) clear();
      if (input.action === "menu") throw cause;
    } finally {
      refresh();
      setBusy(false);
      updating.current = false;
    }
  }

  async function signOut() {
    setActionError("");
    try {
      await requestJson("/api/workspace/session", { method: "POST", body: JSON.stringify({ action: "signOut" }) });
      clear();
    } catch (cause) {
      setActionError(cause instanceof Error ? cause.message : "Sign-out failed. Try again.");
    }
  }

  if (!data) {
    if (error?.status === 401 || error?.status === 403) {
      return <SignIn area={area} onSignIn={refresh} notice={error.status === 403 ? error.message : undefined} />;
    }
    return (
      <main className="grid min-h-screen place-items-center bg-[#f6f1e8] p-5 text-[#183b2a]">
        <div className={cardStyle}>
          <Brand compact />
          <p role="status" className="mt-4 text-sm">{error?.message ?? "Loading the workspace…"}</p>
          {error && <button className="mt-3 text-sm font-bold underline" type="button" onClick={refresh}>Retry</button>}
        </div>
      </main>
    );
  }

  const title = area === "admin" ? "Admin workspace" : "Staff board";
  const heading = area === "staff" ? "Order board" : adminViews.find((item) => item.id === view)?.name;
  const savedNotice = actionError || error?.message || notice;

  return (
    <main className="min-h-screen bg-[#f3efe7] text-[#183b2a] lg:grid lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="flex flex-col gap-4 bg-[#173b2a] p-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:gap-7 lg:p-5">
        <div className="flex items-center justify-between gap-2 lg:block">
          <Brand compact light />
          <span className="text-xs font-bold text-[#ead5af] lg:mt-4 lg:block">{title}</span>
        </div>
        <nav aria-label={title} className="flex flex-wrap items-center gap-1 lg:block lg:space-y-1">
          {(area === "admin" ? adminViews : adminViews.slice(0, 1)).map((item) => (
            <button type="button" key={item.id} onClick={() => { setView(item.id); setNotice(""); setActionError(""); }}
              aria-current={view === item.id ? "page" : undefined}
              className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold lg:w-full ${view === item.id ? "bg-white/15" : "text-[#dde8df] hover:bg-white/10"}`}>
              <NavIcon name={item.id} size={17} aria-hidden="true" /> {item.name}
            </button>
          ))}
          {data.role === "admin" && (
            <Link href={area === "admin" ? "/staff" : "/admin"} className="rounded-xl px-3 py-2.5 text-sm text-[#dde8df] hover:underline lg:block">
              {area === "admin" ? "Staff board" : "Admin workspace"}
            </Link>
          )}
        </nav>
        <button type="button" onClick={() => void signOut()} className="self-start rounded-xl px-3 py-2 text-sm font-bold text-[#dde8df] hover:bg-white/10 lg:mt-auto">
          Sign out
        </button>
      </aside>

      <div className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-9">
        <header className="mb-6">
          <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">{heading}</h1>
          <p className="mt-2 text-sm text-[#56685c]">{viewDescription[view]}</p>
        </header>
        {savedNotice && (
          <p role={actionError ? "alert" : "status"} className={`mb-5 rounded-xl p-3 text-sm ${actionError || error ? "bg-[#f1e2cb] text-[#684727]" : "bg-[#dfece2]"}`}>
            {savedNotice}
          </p>
        )}
        {view === "orders" && <OrderBoard orders={data.orders} busy={busy} update={update} />}
        {view === "menu" && <MenuManager menu={data.menu} busy={busy} update={update} />}
        {view === "tables" && <TableLinks orders={data.orders} />}
        {view === "reports" && <Sales sales={data.sales} />}
      </div>
    </main>
  );
}
