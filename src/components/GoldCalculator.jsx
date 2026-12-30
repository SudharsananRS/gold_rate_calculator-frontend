import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  amountInrToGrams,
  gramsToAmountInr,
  KARAT_OPTIONS,
} from "../lib/goldMath.js";
import { convertCurrency } from "../api.js";

function KaratDropdown({ value, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const selected = KARAT_OPTIONS.find((k) => k.value === value);

  return (
    <div ref={rootRef} className="relative w-full sm:max-w-xs">
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="input-lift flex w-full items-center justify-between gap-3 text-left disabled:opacity-40"
        onClick={() => !disabled && setOpen((o) => !o)}
      >
        <span>{selected?.label ?? "Select purity"}</span>
        <span
          className={`select-none text-xs text-amber-200/55 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          ▼
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            key="karat-list"
            role="listbox"
            aria-label="Purity"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 z-50 mt-1 max-h-56 overflow-auto rounded-xl border border-gold-500/35 bg-[#14161f] py-1 shadow-[0_16px_48px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]"
          >
            {KARAT_OPTIONS.map((k) => (
              <li key={k.value} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={k.value === value}
                  className={`w-full px-4 py-2.5 text-left text-sm transition-colors ${
                    k.value === value
                      ? "bg-gold-800/40 text-gold-50"
                      : "text-amber-100 hover:bg-gold-600/20 hover:text-gold-50"
                  }`}
                  onClick={() => {
                    onChange(k.value);
                    setOpen(false);
                  }}
                >
                  {k.label}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

const MODES = [
  { id: "amountToGrams", label: "Amount → Grams" },
  { id: "gramsToAmount", label: "Grams → Amount" },
  { id: "currency", label: "Currency" },
];

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "SGD", "JPY"];

export default function GoldCalculator({
  pricePerGram24k,
  latestDate,
  loading,
  error,
}) {
  const [mode, setMode] = useState("amountToGrams");
  const [karat, setKarat] = useState(22);
  const [amountInput, setAmountInput] = useState("");
  const [gramsInput, setGramsInput] = useState("");
  const [moneyCurrency, setMoneyCurrency] = useState("INR");
  const [convFrom, setConvFrom] = useState("INR");
  const [convTo, setConvTo] = useState("USD");
  const [convAmount, setConvAmount] = useState("1000");
  const [convResult, setConvResult] = useState(null);
  const [convBusy, setConvBusy] = useState(false);
  const [convErr, setConvErr] = useState(null);

  const spot = pricePerGram24k ?? 0;

  const gramsToInr = useMemo(() => {
    if (!spot || mode !== "gramsToAmount") return null;
    const g = parseFloat(String(gramsInput).replace(/,/g, ""));
    if (!Number.isFinite(g)) return null;
    return gramsToAmountInr(g, spot, karat);
  }, [mode, gramsInput, spot, karat]);

  const [asyncGrams, setAsyncGrams] = useState(null);
  const [asyncBusy, setAsyncBusy] = useState(false);
  const [asyncErr, setAsyncErr] = useState(null);

  const runAmountToGrams = async () => {
    const amt = parseFloat(String(amountInput).replace(/,/g, ""));
    if (!Number.isFinite(amt) || !spot) return;
    setAsyncBusy(true);
    setAsyncGrams(null);
    setAsyncErr(null);
    try {
      let inr = amt;
      if (moneyCurrency !== "INR") {
        const r = await convertCurrency(moneyCurrency, "INR", amt);
        inr = r.result;
      }
      const g = amountInrToGrams(inr, spot, karat);
      setAsyncGrams(g);
    } catch (e) {
      setAsyncGrams(null);
      setAsyncErr(e.message || "Conversion failed");
    } finally {
      setAsyncBusy(false);
    }
  };

  const runCurrencyConvert = async () => {
    const a = parseFloat(String(convAmount).replace(/,/g, ""));
    if (!Number.isFinite(a)) return;
    setConvBusy(true);
    setConvErr(null);
    setConvResult(null);
    try {
      const r = await convertCurrency(convFrom, convTo, a);
      setConvResult(r.result);
    } catch (e) {
      setConvErr(e.message);
    } finally {
      setConvBusy(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="glass-panel p-5 sm:p-8"
    >
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl tracking-tight text-gold-300">
            Calculator
          </h2>
          <p className="mt-1 text-sm text-amber-100/55">
            24K spot (INR/g) from your data feed — purity adjusts effective
            price.
          </p>
        </div>
        <div className="text-right text-sm text-amber-100/50">
          {loading && <span>Loading spot…</span>}
          {!loading && error && (
            <span className="text-red-300/90">Could not load spot price</span>
          )}
          {!loading && !error && spot > 0 && (
            <>
              <div className="font-mono text-lg text-gold-200">
                ₹{spot.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                <span className="text-sm text-amber-100/50"> / g · 24K</span>
              </div>
              {latestDate && (
                <div className="text-xs">
                  As of {new Date(latestDate).toLocaleDateString("en-IN")}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {MODES.map((m) => (
          <motion.button
            key={m.id}
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setMode(m.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
              mode === m.id
                ? "bg-gradient-to-r from-gold-700/50 to-amber-700/40 text-gold-50 shadow-[0_4px_20px_-4px_rgba(184,134,11,0.4)] ring-1 ring-gold-400/35"
                : "border border-white/10 bg-white/[0.04] text-amber-100/70 hover:border-gold-500/25 hover:bg-white/[0.08]"
            }`}
          >
            {m.label}
          </motion.button>
        ))}
      </div>

      <div className="mb-4">
        <label className="mb-2 block text-xs uppercase tracking-wider text-amber-100/45">
          Purity
        </label>
        <KaratDropdown
          value={karat}
          onChange={setKarat}
          disabled={mode === "currency"}
        />
      </div>

      <AnimatePresence mode="wait">
        {mode === "amountToGrams" && (
          <motion.div
            key="a2g"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            className="space-y-4"
          >
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-amber-100/45">
                Amount
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="e.g. 50000"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="input-lift flex-1 font-mono"
                />
                <select
                  value={moneyCurrency}
                  onChange={(e) => setMoneyCurrency(e.target.value)}
                  className="input-lift sm:w-36"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={asyncBusy || !spot}
              onClick={runAmountToGrams}
              className="w-full rounded-xl bg-gradient-to-r from-amber-700 via-gold-600 to-amber-600 py-3 text-sm font-semibold text-charcoal-950 shadow-[0_8px_28px_-6px_rgba(184,134,11,0.55)] transition hover:shadow-[0_12px_36px_-6px_rgba(212,165,116,0.45)] disabled:opacity-40"
            >
              {asyncBusy ? "Converting…" : "Calculate gold weight"}
            </motion.button>
            {asyncErr && (
              <p className="text-sm text-red-300/90">{asyncErr}</p>
            )}
            {asyncGrams != null && Number.isFinite(asyncGrams) && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-gold-500/30 bg-gradient-to-br from-gold-900/35 via-black/30 to-transparent px-4 py-4 shadow-[inset_0_1px_0_rgba(251,211,141,0.08)] backdrop-blur-sm"
              >
                <div className="text-xs text-amber-100/50">Gold weight</div>
                <div className="font-display text-3xl text-gold-200">
                  {asyncGrams.toLocaleString("en-IN", {
                    maximumFractionDigits: 3,
                  })}{" "}
                  g
                </div>
                <div className="mt-1 text-xs text-amber-100/45">
                  At {karat}K using 24K spot.
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {mode === "gramsToAmount" && (
          <motion.div
            key="g2a"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            className="space-y-4"
          >
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-amber-100/45">
                Weight (grams)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                placeholder="e.g. 15.55"
                value={gramsInput}
                onChange={(e) => setGramsInput(e.target.value)}
                className="input-lift w-full font-mono"
              />
            </div>
            {gramsToInr != null && Number.isFinite(gramsToInr) && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-gold-500/30 bg-gradient-to-br from-gold-900/35 via-black/30 to-transparent px-4 py-4 shadow-[inset_0_1px_0_rgba(251,211,141,0.08)] backdrop-blur-sm"
              >
                <div className="text-xs text-amber-100/50">Value in INR</div>
                <div className="font-display text-3xl text-gold-200">
                  ₹
                  {gramsToInr.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {mode === "currency" && (
          <motion.div
            key="cur"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-amber-100/45">
                  From
                </label>
                <select
                  value={convFrom}
                  onChange={(e) => setConvFrom(e.target.value)}
                  className="input-lift w-full"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-amber-100/45">
                  To
                </label>
                <select
                  value={convTo}
                  onChange={(e) => setConvTo(e.target.value)}
                  className="input-lift w-full"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-xs uppercase tracking-wider text-amber-100/45">
                  Amount
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={convAmount}
                  onChange={(e) => setConvAmount(e.target.value)}
                  className="input-lift w-full font-mono"
                />
              </div>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={convBusy}
              onClick={runCurrencyConvert}
              className="w-full rounded-xl border border-gold-500/40 bg-gradient-to-r from-gold-900/40 via-gold-800/25 to-gold-900/40 py-3 text-sm font-semibold text-gold-100 shadow-[inset_0_1px_0_rgba(251,211,141,0.12)] backdrop-blur-sm transition hover:border-gold-400/50 hover:shadow-[0_8px_28px_-8px_rgba(212,165,116,0.35)] disabled:opacity-40"
            >
              {convBusy ? "Converting…" : "Convert"}
            </motion.button>
            {convErr && (
              <p className="text-sm text-red-300/90">{convErr}</p>
            )}
            {convResult != null && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-white/12 bg-gradient-to-br from-white/[0.06] to-black/40 px-4 py-4 backdrop-blur-md"
              >
                <div className="text-xs text-amber-100/50">Result</div>
                <div className="font-mono text-2xl text-amber-50">
                  {convResult.toLocaleString("en-IN", { maximumFractionDigits: 4 })}{" "}
                  {convTo}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
