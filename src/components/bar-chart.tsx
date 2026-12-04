"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { COLORS } from "@/lib/catalog";
import { formatAmount, formatCompact, sum } from "@/lib/format";

type Segment = { key: string; name: string; color: string; value: number };
export type ChartColumn = { tick: string; label: string; segments: Segment[] };

const PLOT_HEIGHT = 150;

/** Rounds up to a tidy axis maximum: 1, 2, 2.5, 5 or 10 times a power of ten. */
function axisMax(value: number) {
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 5, 10].map((step) => step * magnitude).find((max) => max >= value) ?? value;
}

const columnTotal = (column: ChartColumn) => sum(column.segments, (s) => s.value);

/**
 * Stacked bars. Tapping a column swaps `children` (the summary) for that column's breakdown.
 * With `showTotals`, every column's total sits above its bar instead.
 */
export function BarChart({ columns, kicker, showTotals = false, children }: { columns: ChartColumn[]; kicker: string; showTotals?: boolean; children: ReactNode }) {
  const [selected, setSelected] = useState<number | null>(null);
  const plot = useRef<HTMLDivElement>(null);
  const max = axisMax(Math.max(...columns.map(columnTotal)) || 1);
  const active = selected === null || showTotals ? undefined : columns[selected];

  useEffect(() => {
    if (selected === null) return;
    const clear = (event: MouseEvent) => {
      if (!plot.current?.contains(event.target as Node)) setSelected(null);
    };
    document.addEventListener("click", clear);
    return () => document.removeEventListener("click", clear);
  }, [selected]);

  return (
    <div className="flex flex-col gap-3.5">
      {active ? <Breakdown column={active} kicker={kicker} /> : children}

      {showTotals && (
        <div className="mr-12 flex gap-2">
          {columns.map((column) => (
            <div key={column.label} className="min-w-0 flex-1 rounded-xl bg-inset px-2 py-2 text-center">
              {columns.length <= 4 && <div className="text-[11px]/[13px] font-semibold tracking-normal text-secondary uppercase">Total</div>}
              <div className={`truncate font-bold tracking-normal ${columns.length <= 2 ? "text-bar" : columns.length <= 4 ? "text-control" : "text-[11px]/[14px]"}`}>
                {columns.length <= 2 ? formatAmount(columnTotal(column)) : formatCompact(columnTotal(column))}
              </div>
              <div className="text-caption text-secondary">{column.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <div ref={plot} className="flex min-w-0 flex-1 bg-[linear-gradient(var(--color-grid),var(--color-grid)),linear-gradient(var(--color-grid),var(--color-grid))] bg-[length:100%_1px] bg-[position:0_0,0_75px] bg-no-repeat">
          {columns.map((column, i) => (
            <button
              key={column.label}
              type="button"
              disabled={showTotals}
              aria-pressed={selected === i}
              aria-label={`${column.label}: ${formatAmount(columnTotal(column))}`}
              onClick={() => setSelected(selected === i ? null : i)}
              className={`flex min-w-0 flex-1 flex-col items-center transition-opacity ${active && selected !== i ? "opacity-30" : ""}`}
            >
              <span className="flex w-full flex-col items-center justify-end border-b border-separator px-1" style={{ height: PLOT_HEIGHT }}>
                {(showTotals || selected === i) && <span className="-mt-3.5 mb-[3px] w-0.5 flex-1 rounded-full bg-faint" />}
                <span className="flex w-full max-w-[26px] flex-col-reverse overflow-hidden rounded-[7px]">
                  {column.segments.filter((s) => s.value > 0).map((s) => (
                    <span key={s.key} style={{ background: s.color, height: Math.max(2, Math.round((s.value / max) * PLOT_HEIGHT)) }} />
                  ))}
                </span>
              </span>
              <span className="mt-1.5 text-caption text-secondary">{column.tick}</span>
            </button>
          ))}
        </div>
        <div className="-mt-1.5 flex w-10 flex-col justify-between text-[11px]/[13px] tracking-normal text-secondary" style={{ height: PLOT_HEIGHT }}>
          <span>{formatCompact(max)}</span>
          <span>{formatCompact(max / 2)}</span>
          <span>$ 0</span>
        </div>
      </div>
    </div>
  );
}

function Breakdown({ column, kicker }: { column: ChartColumn; kicker: string }) {
  const sorted = column.segments.filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
  const rest = sorted.slice(3);
  const rows = rest.length > 1 ? [...sorted.slice(0, 3), { key: "rest", name: `${rest.length} more`, color: COLORS.gray, value: sum(rest, (s) => s.value) }] : sorted;
  return (
    <div className="flex h-summary gap-3 overflow-hidden rounded-[14px] bg-inset px-3 py-2">
      <div className="flex shrink-0 flex-col justify-center">
        <span className="text-caption font-semibold text-secondary uppercase">{kicker}</span>
        <span className="text-title2">{formatAmount(columnTotal(column))}</span>
        <span className="text-caption text-secondary">{column.label}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center text-[12px]/[15px] tracking-normal">
        {rows.map((s) => (
          <div key={s.key} className="flex items-center justify-end gap-1.5">
            <span className="size-2 shrink-0 rounded-full" style={{ background: s.color }} />
            <span className="truncate">{s.name}</span>
            <span className="min-w-10 shrink-0 text-right font-semibold">{formatCompact(s.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The summary shown above a chart when no column is selected. */
export function ChartSummary({ label, total, note }: { label: string; total: number; note: string }) {
  return (
    <div className="flex min-h-summary flex-col gap-0.5">
      <span className="text-subhead text-secondary">{label}</span>
      <span className="text-title1">{formatAmount(total)}</span>
      <span className="text-footnote text-secondary">{note}</span>
    </div>
  );
}
