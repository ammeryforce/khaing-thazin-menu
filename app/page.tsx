import Image from "next/image";
import Link from "next/link";
import { Brand } from "./components/brand";
import { ArrowIcon } from "./components/icons";

const howToOrder = [
  { title: "Pick your dishes", detail: "Browse the menu in English or Burmese and add your favorites to the cart." },
  { title: "Send your order", detail: "Choose your table and add any requests for the kitchen." },
  { title: "Follow its progress", detail: "See when your order is being prepared, ready, and served. Pay at the restaurant." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f6f1e8] text-[#183b2a]">
      <header className="border-b border-[#183b2a]/10 bg-[#fffdf8]">
        <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Brand />
          <Link href="/menu#orders" className="rounded-full border border-[#183b2a]/15 px-4 py-2.5 text-sm font-bold hover:bg-[#f6f1e8]">
            Track orders
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-14 lg:py-16">
        <div>
          <p lang="my" className="text-sm font-semibold text-[#735732]">ခိုင်သဇင် လက်ဖက်ရည်ဆိုင်</p>
          <h1 className="mt-4 max-w-xl font-serif text-[clamp(3.1rem,6vw,6rem)] leading-[.98] tracking-[-0.05em]">
            Burmese tea shop favorites
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[#56685c]">
            Order mohinga, flaky paratha, and a cup of Burmese milk tea right from your table at Khaing Thazin.
          </p>
          <Link href="/menu" className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#183b2a] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#2f5842]">
            Browse the menu <ArrowIcon size={17} aria-hidden="true" />
          </Link>
        </div>

        <figure className="overflow-hidden rounded-3xl border border-[#183b2a]/10 bg-[#fffdf8] shadow-[0_18px_45px_rgba(24,59,42,.09)]">
          <div className="relative aspect-[4/3] sm:aspect-[5/3] lg:aspect-[4/3]">
            <Image
              src="/images/burmese-tea-shop-spread.png"
              alt="Mohinga, tea leaf salad, paratha and milk tea"
              fill preload sizes="(max-width: 1023px) 100vw, 55vw" className="object-cover"
            />
          </div>
          <figcaption className="px-5 py-3 text-sm text-[#56685c]">Mohinga, laphet thoke, paratha, and milk tea</figcaption>
        </figure>
      </section>

      <section className="border-y border-[#183b2a]/10 bg-[#fffdf8]" aria-labelledby="how-to-order">
        <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8">
          <h2 id="how-to-order" className="font-serif text-3xl tracking-tight">How to order</h2>
          <ol className="mt-5 grid gap-5 sm:grid-cols-3 sm:gap-8">
            {howToOrder.map((step) => (
              <li key={step.title} className="border-t border-[#183b2a]/15 pt-4">
                <h3 className="font-bold">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-[#56685c]">{step.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-7 sm:px-8">
        <Brand compact />
        <nav className="flex flex-wrap gap-5 text-sm font-semibold text-[#56685c]" aria-label="Restaurant team">
          <Link href="/staff" className="hover:underline">Staff sign-in</Link>
          <Link href="/admin" className="hover:underline">Admin sign-in</Link>
        </nav>
      </footer>
    </main>
  );
}
