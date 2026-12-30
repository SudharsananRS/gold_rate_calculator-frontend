const prefix = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function fetchGoldPrices(range) {
  const q = new URLSearchParams({ range, currency: "INR" });
  const res = await fetch(`${prefix}/api/gold-prices?${q}`);
  if (!res.ok) throw new Error("Failed to load gold prices");
  return res.json();
}

export async function convertCurrency(from, to, amount) {
  const q = new URLSearchParams({ from, to, amount: String(amount) });
  const res = await fetch(`${prefix}/api/convert?${q}`);
  if (!res.ok) {
    const j = await res.json().catch(() => ({}));
    throw new Error(j.error || "Convert failed");
  }
  return res.json();
}
