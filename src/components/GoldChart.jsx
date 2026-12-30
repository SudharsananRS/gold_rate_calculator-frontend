import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  ComposedChart,
} from "recharts";
import { fetchGoldPrices } from "../api.js";

const RANGES = ["1D", "7D", "1M", "1Y", "3Y", "5Y", "10Y"];

function downsample(rows, maxPoints) {
  if (rows.length <= maxPoints) return rows;
  const step = Math.ceil(rows.length / maxPoints);
  const out = [];
  for (let i = 0; i < rows.length; i += step) out.push(rows[i]);
  const last = rows[rows.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
}

function formatTick(ts, range) {
  const d = new Date(ts);
  if (range === "1D" || range === "7D")
    return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  if (range === "1M")
    return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  return d.toLocaleDateString("en-IN", {
    year: "2-digit",
    month: "short",
  });
}

export default function GoldChart({ onLatestMeta, onError }) {
  const [range, setRange] = useState("1D");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [raw, setRaw] = useState([]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr(null);
    fetchGoldPrices(range)
      .then((data) => {
        if (cancelled) return;
        setRaw(data.prices || []);
        if (onLatestMeta && data.latestPrice != null) {
          onLatestMeta({
            price: data.latestPrice,
            date: data.latestDate,
          });
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setErr(e.message);
          onError?.(e.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [range, onLatestMeta, onError]);

  const chartData = useMemo(() => {
    const mapped = raw.map((p) => ({
      t: new Date(p.date).getTime(),
      price: p.price,
      label: new Date(p.date).toLocaleString("en-IN"),
    }));
    return downsample(mapped, 480);
  }, [raw]);

  const yDomain = useMemo(() => {
    if (!chartData.length) return ["auto", "auto"];
    const vals = chartData.map((d) => d.price);
    const lo = Math.min(...vals);
    const hi = Math.max(...vals);
    const pad = (hi - lo) * 0.06 || hi * 0.01;
    return [lo - pad, hi + pad];
  }, [chartData]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.08 }}
      className="glass-panel p-5 sm:p-8"
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl tracking-tight text-gold-300">
            Gold trend
          </h2>
          <p className="mt-1 text-sm text-amber-100/55">
            INR per gram (24K) — mock historical series for visualization.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {RANGES.map((r) => (
            <motion.button
              key={r}
              type="button"
              layout
              whileTap={{ scale: 0.96 }}
              onClick={() => setRange(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                range === r
                  ? "bg-gradient-to-r from-gold-700/55 to-amber-800/45 text-gold-50 shadow-[0_4px_16px_-4px_rgba(184,134,11,0.45)] ring-1 ring-gold-400/40"
                  : "border border-white/10 bg-white/[0.04] text-amber-100/65 hover:border-gold-500/20 hover:bg-white/[0.08]"
              }`}
            >
              {r}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="chart-well h-[320px] w-full p-3 sm:h-[380px] sm:p-4">
        {loading && (
          <div className="flex h-full items-center justify-center text-amber-100/45">
            Loading chart…
          </div>
        )}
        {!loading && err && (
          <div className="flex h-full items-center justify-center text-red-300/90">
            {err}
          </div>
        )}
        {!loading && !err && chartData.length === 0 && (
          <div className="flex h-full items-center justify-center text-amber-100/45">
            No data in range — check server/data/gold-prices-seed.json.
          </div>
        )}
        {!loading && !err && chartData.length > 0 && (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.28} />
                  <stop offset="55%" stopColor="#d4a574" stopOpacity={0.12} />
                  <stop offset="100%" stopColor="#b8860b" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="goldLineStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="50%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#d4a574" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 6" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="t"
                type="number"
                domain={["dataMin", "dataMax"]}
                tickFormatter={(v) => formatTick(v, range)}
                stroke="rgba(251,191,36,0.25)"
                tick={{ fill: "rgba(251, 211, 141, 0.45)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={yDomain}
                stroke="rgba(251,191,36,0.25)"
                tick={{ fill: "rgba(251, 211, 141, 0.45)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${Math.round(v)}`}
              />
              <Tooltip
                contentStyle={{
                  background:
                    "linear-gradient(145deg, rgba(22,20,16,0.95) 0%, rgba(10,10,14,0.98) 100%)",
                  border: "1px solid rgba(212,165,116,0.35)",
                  borderRadius: 12,
                  boxShadow:
                    "0 12px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(251,211,141,0.08)",
                  backdropFilter: "blur(12px)",
                }}
                labelStyle={{ color: "rgba(251, 211, 141, 0.8)" }}
                formatter={(value) => [
                  `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`,
                  "Price / g",
                ]}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.label || ""
                }
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke="none"
                fill="url(#goldFill)"
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="price"
                stroke="url(#goldLineStroke)"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: "#fbbf24", stroke: "#78350f" }}
                isAnimationActive
                animationDuration={600}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </motion.section>
  );
}
