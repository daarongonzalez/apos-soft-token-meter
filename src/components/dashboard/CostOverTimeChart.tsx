"use client";

import { useEffect, useRef, useState } from "react";
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { getModelColor } from "@/lib/model-colors";

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend, Filler);

interface DailyCost {
  date: string;
  byModel: Record<string, number>;
}

type Preset = "7d" | "30d" | "90d" | "custom";

interface Props {
  projectId: string;
}

function formatDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function presetRange(preset: Preset): { from: Date; to: Date } {
  const to = new Date();
  const days = preset === "7d" ? 7 : preset === "90d" ? 90 : 30;
  const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return { from, to };
}

export function CostOverTimeChart({ projectId }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const [preset, setPreset] = useState<Preset>("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      let from: Date, to: Date;
      if (preset === "custom" && customFrom && customTo) {
        from = new Date(customFrom);
        to = new Date(customTo);
      } else if (preset !== "custom") {
        ({ from, to } = presetRange(preset));
      } else {
        setLoading(false);
        return;
      }

      const params = new URLSearchParams({
        from: from.toISOString(),
        to: to.toISOString(),
      });
      const res = await fetch(`/api/v1/projects/${projectId}/summary?${params}`);
      if (!res.ok) { setLoading(false); return; }
      const data = await res.json();
      const dailyCosts: DailyCost[] = data.dailyCosts ?? [];

      if (dailyCosts.length === 0) {
        setEmpty(true);
        setLoading(false);
        if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; }
        return;
      }
      setEmpty(false);

      const dates = dailyCosts.map((d) => d.date);
      const models = [...new Set(dailyCosts.flatMap((d) => Object.keys(d.byModel)))];

      const datasets = models.map((model) => {
        const { color, dash } = getModelColor(model);
        return {
          label: model,
          data: dates.map((date) => {
            const day = dailyCosts.find((d) => d.date === date);
            return parseFloat(((day?.byModel[model] ?? 0)).toFixed(6));
          }),
          borderColor: color,
          backgroundColor: color + "18",
          borderDash: dash,
          borderWidth: 2,
          pointRadius: dates.length <= 14 ? 3 : 0,
          pointHoverRadius: 4,
          tension: 0.3,
          fill: false,
        };
      });

      if (chartRef.current) chartRef.current.destroy();

      if (!canvasRef.current) { setLoading(false); return; }
      chartRef.current = new Chart(canvasRef.current, {
        type: "line",
        data: { labels: dates.map(formatDate), datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ${ctx.dataset.label}: $${(ctx.parsed.y as number).toFixed(4)}`,
                footer: (items) => {
                  const total = items.reduce((s, i) => s + (i.parsed.y as number), 0);
                  return `Total: $${total.toFixed(4)}`;
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { maxTicksLimit: 8, font: { size: 11 } },
            },
            y: {
              min: 0,
              ticks: {
                font: { size: 11 },
                callback: (v) => `$${Number(v).toFixed(2)}`,
              },
              grid: { color: "#f0f0ee" },
            },
          },
        },
      });
      setLoading(false);
    }

    load();
    return () => { if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, preset, customFrom, customTo]);

  const models = chartRef.current?.data.datasets.map((d) => ({
    label: d.label ?? "",
    color: (d.borderColor as string) ?? "#888",
    dash: (d as { borderDash?: number[] }).borderDash ?? [],
  })) ?? [];

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-sm)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Cost over time</h2>
        <div className="flex flex-wrap items-center gap-2">
          {(["7d", "30d", "90d", "custom"] as Preset[]).map((p) => (
            <button
              key={p}
              onClick={() => setPreset(p)}
              className={[
                "rounded-[var(--radius-sm)] px-3 py-1 text-xs font-medium transition-colors",
                preset === p
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--neutral-lightest)] text-[var(--fg-muted)] hover:bg-[var(--neutral-light)]",
              ].join(" ")}
            >
              {p === "7d" ? "Last 7 days" : p === "30d" ? "Last 30 days" : p === "90d" ? "Last 90 days" : "Custom"}
            </button>
          ))}
          {preset === "custom" && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="rounded border border-[var(--border)] px-2 py-1 text-xs"
              />
              <span className="text-xs text-[var(--fg-subtle)]">to</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="rounded border border-[var(--border)] px-2 py-1 text-xs"
              />
            </div>
          )}
        </div>
      </div>

      {/* Custom legend */}
      {models.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {models.map((m) => (
            <div key={m.label} className="flex items-center gap-1.5 text-xs text-[var(--fg-muted)]">
              <svg width="20" height="10" className="flex-shrink-0">
                <line
                  x1="0" y1="5" x2="20" y2="5"
                  stroke={m.color}
                  strokeWidth="2"
                  strokeDasharray={m.dash.join(",")}
                />
              </svg>
              {m.label}
            </div>
          ))}
        </div>
      )}

      <div className="relative mt-4 h-[280px]">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm text-[var(--fg-subtle)]">Loading…</span>
          </div>
        )}
        {!loading && empty && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm text-[var(--fg-subtle)]">No cost data for this range.</span>
          </div>
        )}
        <canvas ref={canvasRef} className={loading || empty ? "opacity-0" : ""} />
      </div>
    </div>
  );
}
