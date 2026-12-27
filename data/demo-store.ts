/**
 * Sample goods for the guided storefront in the Rovado studio. The names,
 * prices and stock are invented. None of this comes from Rovado.
 */
export type DemoCategory = "Phones" | "Laptops" | "Accessories";
export type DemoArt = "phone" | "laptop" | "earbuds" | "headphones" | "charger" | "keyboard";
export type DemoProduct = { id: string; name: string; category: DemoCategory; art: DemoArt; hue: number; price: number; stock: number; line: string; specs: [string, string][] };

export const demoCategories: DemoCategory[] = ["Phones", "Laptops", "Accessories"];

export const demoProducts: DemoProduct[] = [
  { id: "phone-compact", name: "Sample Phone Compact", category: "Phones", art: "phone", hue: 200, price: 499, stock: 8, line: "A small phone with a long battery life.", specs: [["Screen", "5.9 in"], ["Storage", "128 GB"], ["Charging", "USB-C, wireless"]] },
  { id: "phone-standard", name: "Sample Phone", category: "Phones", art: "phone", hue: 255, price: 649, stock: 14, line: "The one most people would pick.", specs: [["Screen", "6.3 in"], ["Storage", "256 GB"], ["Charging", "USB-C, wireless"]] },
  { id: "phone-max", name: "Sample Phone Max", category: "Phones", art: "phone", hue: 285, price: 899, stock: 3, line: "The largest screen and three cameras.", specs: [["Screen", "6.8 in"], ["Storage", "512 GB"], ["Charging", "USB-C, wireless"]] },
  { id: "phone-lite", name: "Sample Phone Lite", category: "Phones", art: "phone", hue: 165, price: 279, stock: 0, line: "The basics, at a low price.", specs: [["Screen", "6.1 in"], ["Storage", "64 GB"], ["Charging", "USB-C"]] },
  { id: "laptop-air", name: "Sample Laptop 13", category: "Laptops", art: "laptop", hue: 210, price: 999, stock: 6, line: "Thin, quiet and light enough to forget.", specs: [["Screen", "13.4 in"], ["Memory", "16 GB"], ["Storage", "512 GB"]] },
  { id: "laptop-studio", name: "Sample Laptop 15", category: "Laptops", art: "laptop", hue: 260, price: 1449, stock: 4, line: "More screen and more memory for long work.", specs: [["Screen", "15.6 in"], ["Memory", "32 GB"], ["Storage", "1 TB"]] },
  { id: "laptop-build", name: "Sample Laptop Build", category: "Laptops", art: "laptop", hue: 300, price: 1899, stock: 2, line: "A workstation for compiling and rendering.", specs: [["Screen", "16 in"], ["Memory", "64 GB"], ["Storage", "2 TB"]] },
  { id: "laptop-school", name: "Sample Laptop Basic", category: "Laptops", art: "laptop", hue: 150, price: 549, stock: 11, line: "For notes, browsing and coursework.", specs: [["Screen", "14 in"], ["Memory", "8 GB"], ["Storage", "256 GB"]] },
  { id: "earbuds", name: "Wireless Earbuds", category: "Accessories", art: "earbuds", hue: 190, price: 89, stock: 25, line: "Small case, clear calls.", specs: [["Battery", "6 h, 24 h with case"], ["Connection", "Bluetooth"]] },
  { id: "headphones", name: "Wireless Headphones", category: "Accessories", art: "headphones", hue: 270, price: 179, stock: 9, line: "Over the ear, with noise cancelling.", specs: [["Battery", "30 h"], ["Connection", "Bluetooth, 3.5 mm"]] },
  { id: "charger", name: "65 W Charger", category: "Accessories", art: "charger", hue: 170, price: 39, stock: 40, line: "Charges a laptop and a phone together.", specs: [["Ports", "2 × USB-C"], ["Output", "65 W"]] },
  { id: "keyboard", name: "Compact Keyboard", category: "Accessories", art: "keyboard", hue: 235, price: 119, stock: 7, line: "Low-profile keys in a short layout.", specs: [["Layout", "75%"], ["Connection", "USB-C, wireless"]] },
];

export type DemoSort = "featured" | "low" | "high" | "name";

/** Every word typed has to appear somewhere in the product. */
export function findProducts({ query, category, sort, inStock }: { query: string; category: DemoCategory | null; sort: DemoSort; inStock: boolean }) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = demoProducts.filter((item) => {
    const text = [item.name, item.category, item.line, ...item.specs.flat()].join(" ").toLowerCase();
    return (!category || item.category === category) && (!inStock || item.stock > 0) && words.every((word) => text.includes(word));
  });
  if (sort === "low") found.sort((a, b) => a.price - b.price);
  if (sort === "high") found.sort((a, b) => b.price - a.price);
  if (sort === "name") found.sort((a, b) => a.name.localeCompare(b.name));
  return found;
}

export type DemoCart = Record<string, number>;

/** Never more than there is in stock. Zero removes the line. */
export function setQuantity(cart: DemoCart, id: string, quantity: number): DemoCart {
  const product = demoProducts.find((item) => item.id === id);
  const next = { ...cart };
  const amount = Math.max(0, Math.min(product?.stock ?? 0, Math.floor(quantity)));
  if (amount) next[id] = amount;
  else delete next[id];
  return next;
}

export const cartCount = (cart: DemoCart) => Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
export const cartTotal = (cart: DemoCart) => demoProducts.reduce((sum, item) => sum + item.price * (cart[item.id] ?? 0), 0);
