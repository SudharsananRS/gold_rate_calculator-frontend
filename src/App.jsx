import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import GoldCalculator from "./components/GoldCalculator.jsx";
import GoldChart from "./components/GoldChart.jsx";

export default function App() {
  const [spot, setSpot] = useState({ price: null, date: null });
  const [spotError, setSpotError] = useState(null);

  const onLatestMeta = useCallback((meta) => {
    if (meta?.price != null) {
      setSpot({ price: meta.price, date: meta.date });
      setSpotError(null);
    }
  }, []);

  const onChartError = useCallback((message) => {
    setSpotError(message || "Chart data unavailable");
  }, []);

  return (
    <div className="relative mx-auto min-h-screen max-w-6xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-radial-gold opacity-100"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-24 h-48 bg-gold-glow opacity-80"
        aria-hidden
      />

      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mb-12 text-center"
      >
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold-400/90">
          India · 24K spot
        </p>
        <h1 className="font-display bg-gradient-to-br from-gold-100 via-amber-200 to-gold-500 bg-clip-text text-4xl font-normal tracking-tight text-transparent sm:text-5xl">
          Gold Rate Calculator
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-amber-100/50">
          Convert money to metal, metal to rupees, and major currencies — with
          a clear trend chart for context.
        </p>
      </motion.header>

      <div className="relative space-y-10">
        <GoldCalculator
          pricePerGram24k={spot.price}
          latestDate={spot.date}
          loading={spot.price == null && !spotError}
          error={spotError}
        />
        <GoldChart onLatestMeta={onLatestMeta} onError={onChartError} />
      </div>

      <footer className="relative mt-16 text-center text-xs text-amber-100/30">
        Educational mock data — not financial advice.
      </footer>
    </div>
  );
}
