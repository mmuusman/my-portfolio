"use client";

import { ArrowLeft, Heart, Minus, PackageOpen, Plus, Search, ShoppingCart, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ProductArt } from "@/components/studio/product-art";
import { cartCount, cartTotal, demoCategories, demoProducts, findProducts, setQuantity, type DemoCart, type DemoCategory, type DemoProduct, type DemoSort } from "@/data/demo-store";

const dollars = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const byId = (id: string) => demoProducts.find((item) => item.id === id)!;

type View = { page: "browse" | "wishlist" | "cart" | "checkout" } | { page: "product"; id: string };

function Stock({ product }: { product: DemoProduct }) {
  if (!product.stock) return <span className="text-bad">Out of stock</span>;
  return product.stock < 5 ? <span className="text-violet">Only {product.stock} left</span> : <span className="text-good">In stock</span>;
}

/**
 * The guided storefront of the Rovado studio. Everything lives in this
 * component's state: it makes no request, stores nothing and sells nothing.
 */
export function StoreDemo() {
  const box = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<View>({ page: "browse" });
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DemoCategory | null>(null);
  const [sort, setSort] = useState<DemoSort>("featured");
  const [inStock, setInStock] = useState(false);
  const [cart, setCart] = useState<DemoCart>({});
  const [wishes, setWishes] = useState<string[]>([]);
  const [said, setSaid] = useState("");
  const moved = useRef(false);

  const place = view.page === "product" ? view.id : view.page;
  useEffect(() => {
    if (!moved.current) return;
    box.current?.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [place]);

  const go = (next: View) => {
    moved.current = true;
    setSaid("");
    setView(next);
  };
  const change = (product: DemoProduct, quantity: number) => {
    const next = setQuantity(cart, product.id, quantity);
    setCart(next);
    const have = next[product.id] ?? 0;
    setSaid(!have ? `${product.name} removed from the cart.` : quantity > have ? `There are only ${have} of ${product.name}.` : `${product.name}: ${have} in the cart.`);
  };
  const wish = (product: DemoProduct) => {
    const has = wishes.includes(product.id);
    setWishes(has ? wishes.filter((id) => id !== product.id) : [...wishes, product.id]);
    setSaid(has ? `${product.name} removed from the wishlist.` : `${product.name} saved to the wishlist.`);
  };

  const wishButton = (product: DemoProduct) => (
    <button type="button" className="btn btn-line btn-small btn-icon" aria-pressed={wishes.includes(product.id)} aria-label={`Wishlist: ${product.name}`} onClick={() => wish(product)}>
      <Heart className={`size-4 ${wishes.includes(product.id) ? "fill-current text-violet" : ""}`} aria-hidden="true" />
    </button>
  );
  const card = (product: DemoProduct) => (
    <li key={product.id} className="panel flex flex-col overflow-hidden bg-surface!">
      <button type="button" className="group block text-left" onClick={() => go({ page: "product", id: product.id })}>
        <ProductArt art={product.art} hue={product.hue} className="w-full transition-transform duration-500 ease-out-expo group-hover:scale-[1.04]" />
        <span className="title block px-4 pt-3 text-lg group-hover:text-accent">{product.name}</span>
      </button>
      <p className="px-4 pt-1 text-sm leading-6 text-muted">{product.line}</p>
      <div className="mt-auto flex items-end justify-between gap-3 p-4">
        <p>
          <span className="block text-lg font-medium tabular-nums">{dollars(product.price)}</span>
          <span className="block text-[13px]">
            <Stock product={product} />
          </span>
        </p>
        <span className="flex gap-1.5">
          {wishButton(product)}
          <button type="button" className="btn btn-solid btn-small btn-icon" disabled={!product.stock} aria-label={`Add ${product.name} to the cart`} onClick={() => change(product, (cart[product.id] ?? 0) + 1)}>
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </span>
      </div>
    </li>
  );

  const found = findProducts({ query, category, sort, inStock });
  const count = cartCount(cart);
  const grid = "mt-5 grid grid-cols-1 gap-4 @md:grid-cols-2 @3xl:grid-cols-3 @6xl:grid-cols-4";
  const product = view.page === "product" ? byId(view.id) : null;

  return (
    <div ref={box} className="@container h-full overflow-y-auto bg-background" data-lenis-prevent>
      <header className="sticky top-0 z-10 border-b border-line bg-surface">
        <p className="bg-violet-soft px-4 py-1.5 text-center text-[13px]">Sample store. Nothing here can be bought.</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 @3xl:px-8">
          <button type="button" className="title mr-auto text-xl hover:text-accent" onClick={() => go({ page: "browse" })}>
            Sample Tech
          </button>
          <div className="relative w-full @2xl:order-none @2xl:w-80 @max-2xl:order-last">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              className="field min-h-10! py-1.5! pl-10!"
              placeholder="Search products"
              aria-label="Search products"
              maxLength={60}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                if (view.page !== "browse") setView({ page: "browse" });
              }}
            />
          </div>
          <button type="button" className="btn btn-line btn-small" onClick={() => go({ page: "wishlist" })}>
            <Heart className="size-4" aria-hidden="true" /> <span className="tabular-nums">{wishes.length}</span>
            <span className="sr-only"> in the wishlist</span>
          </button>
          <button type="button" className="btn btn-line btn-small" onClick={() => go({ page: "cart" })}>
            <ShoppingCart className="size-4" aria-hidden="true" /> <span className="tabular-nums">{count}</span>
            <span className="sr-only"> in the cart</span>
          </button>
        </div>
      </header>

      <div className="px-4 py-6 @3xl:px-8 @3xl:py-8">
        <p role="status" className="min-h-6 text-sm text-muted">
          {said}
        </p>

        {view.page === "browse" ? (
          <>
            <h2 ref={heading} tabIndex={-1} className="display mt-1 text-4xl outline-none @3xl:text-5xl">
              {category ?? "Everything"}
            </h2>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
                <button type="button" className="choice" aria-pressed={!category} onClick={() => setCategory(null)}>
                  All
                </button>
                {demoCategories.map((item) => (
                  <button key={item} type="button" className="choice" aria-pressed={category === item} onClick={() => setCategory(item)}>
                    {item}
                  </button>
                ))}
              </div>
              <label className="flex min-h-10 items-center gap-2 px-2 text-sm">
                <input type="checkbox" checked={inStock} onChange={(event) => setInStock(event.target.checked)} className="size-4 accent-(--accent)" /> In stock only
              </label>
              <select className="field min-h-10! w-auto! py-1.5! text-sm! @2xl:ml-auto" aria-label="Sort by" value={sort} onChange={(event) => setSort(event.target.value as DemoSort)}>
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="name">Name</option>
              </select>
            </div>
            <p className="mt-4 text-sm text-muted" aria-live="polite">
              {found.length} {found.length === 1 ? "product" : "products"}
            </p>
            {found.length ? (
              <ul className={grid}>{found.map(card)}</ul>
            ) : (
              <div className="panel mt-5 p-10 text-center">
                <p className="title text-lg">Nothing matches</p>
                <button
                  type="button"
                  className="btn btn-line btn-small mt-4"
                  onClick={() => {
                    setQuery("");
                    setCategory(null);
                    setInStock(false);
                  }}
                >
                  Show everything
                </button>
              </div>
            )}
          </>
        ) : null}

        {product ? (
          <>
            <button type="button" className="inline-flex min-h-10 items-center gap-2 text-sm text-muted hover:text-accent" onClick={() => go({ page: "browse" })}>
              <ArrowLeft className="size-4" aria-hidden="true" /> Back to products
            </button>
            <div className="mt-3 grid items-start gap-8 @2xl:grid-cols-2">
              <ProductArt art={product.art} hue={product.hue} className="panel w-full bg-surface" />
              <div>
                <p className="text-sm text-muted">{product.category}</p>
                <h2 ref={heading} tabIndex={-1} className="display mt-1 text-4xl outline-none">
                  {product.name}
                </h2>
                <p className="mt-3 text-lg leading-8 text-muted">{product.line}</p>
                <p className="mt-4 text-2xl font-medium tabular-nums">{dollars(product.price)}</p>
                <p className="mt-1 text-sm">
                  <Stock product={product} />
                </p>
                <div className="mt-5 flex gap-2">
                  <button type="button" className="btn btn-solid" disabled={!product.stock} onClick={() => change(product, (cart[product.id] ?? 0) + 1)}>
                    <ShoppingCart className="size-4" aria-hidden="true" /> Add to cart
                  </button>
                  {wishButton(product)}
                </div>
                <dl className="mt-7 divide-y divide-line border-y border-line text-sm">
                  {product.specs.map(([name, value]) => (
                    <div key={name} className="grid grid-cols-[7rem_1fr] gap-4 py-2.5">
                      <dt className="text-muted">{name}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </>
        ) : null}

        {view.page === "wishlist" ? (
          <>
            <h2 ref={heading} tabIndex={-1} className="display mt-1 text-4xl outline-none">
              Wishlist
            </h2>
            {wishes.length ? <ul className={grid}>{wishes.map((id) => card(byId(id)))}</ul> : <Empty text="Save something with the heart and it appears here." onBack={() => go({ page: "browse" })} />}
          </>
        ) : null}

        {view.page === "cart" ? (
          <>
            <h2 ref={heading} tabIndex={-1} className="display mt-1 text-4xl outline-none">
              Cart
            </h2>
            {count ? (
              <div className="mt-5 grid items-start gap-8 @3xl:grid-cols-[1fr_18rem]">
                <ul className="divide-y divide-line border-y border-line">
                  {Object.entries(cart).map(([id, quantity]) => {
                    const item = byId(id);
                    return (
                      <li key={id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                        <ProductArt art={item.art} hue={item.hue} className="w-20 rounded-lg bg-surface" />
                        <span className="min-w-36 flex-1">
                          <span className="block font-medium">{item.name}</span>
                          <span className="block text-sm tabular-nums text-muted">{dollars(item.price)} each</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <button type="button" className="btn btn-line btn-small btn-icon" aria-label={`One fewer ${item.name}`} onClick={() => change(item, quantity - 1)}>
                            <Minus className="size-4" aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center tabular-nums">{quantity}</span>
                          <button type="button" className="btn btn-line btn-small btn-icon" disabled={quantity >= item.stock} aria-label={`One more ${item.name}`} onClick={() => change(item, quantity + 1)}>
                            <Plus className="size-4" aria-hidden="true" />
                          </button>
                          <button type="button" className="btn btn-small btn-icon hover:text-bad" aria-label={`Remove ${item.name}`} onClick={() => change(item, 0)}>
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </span>
                        <span className="w-20 text-right font-medium tabular-nums">{dollars(item.price * quantity)}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="panel bg-surface! p-5">
                  <p className="flex justify-between text-lg font-medium">
                    Total <span className="tabular-nums">{dollars(cartTotal(cart))}</span>
                  </p>
                  <button type="button" className="btn btn-solid mt-4 w-full" onClick={() => go({ page: "checkout" })}>
                    Check out
                  </button>
                </div>
              </div>
            ) : (
              <Empty text="Add a product and its total is worked out here." onBack={() => go({ page: "browse" })} />
            )}
          </>
        ) : null}

        {view.page === "checkout" ? (
          <div className="mx-auto max-w-xl py-10 text-center">
            <h2 ref={heading} tabIndex={-1} className="display text-4xl outline-none">
              The demo stops here
            </h2>
            <p className="mt-4 leading-7 text-muted">
              A real shop would now ask for an address and a payment. This demonstration has no accounts, orders or payments, so nothing was ordered and nothing was charged. Your {count} {count === 1 ? "item stays" : "items stay"} in the cart until you reset it.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <button type="button" className="btn btn-solid" onClick={() => go({ page: "cart" })}>
                Back to the cart
              </button>
              <Link href="/projects/rovado" className="btn btn-line">
                How Rovado was built
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Empty({ text, onBack }: { text: string; onBack: () => void }) {
  return (
    <div className="panel mt-5 grid justify-items-center gap-4 p-10 text-center">
      <PackageOpen className="size-8 text-muted" aria-hidden="true" />
      <p className="text-muted">{text}</p>
      <button type="button" className="btn btn-line btn-small" onClick={onBack}>
        Browse products
      </button>
    </div>
  );
}
