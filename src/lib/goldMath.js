/** Spot `pricePerGram` is 24K INR per gram. */
export function priceForKarat(pricePerGram24k, karat) {
  return pricePerGram24k * (karat / 24);
}

export function amountInrToGrams(amountInr, pricePerGram24k, karat) {
  const p = priceForKarat(pricePerGram24k, karat);
  if (p <= 0) return null;
  return amountInr / p;
}

export function gramsToAmountInr(grams, pricePerGram24k, karat) {
  const p = priceForKarat(pricePerGram24k, karat);
  if (p <= 0) return null;
  return grams * p;
}

export const KARAT_OPTIONS = [
  { value: 24, label: "24K (99.9%)" },
  { value: 22, label: "22K (91.6%)" },
  { value: 18, label: "18K (75%)" },
];
