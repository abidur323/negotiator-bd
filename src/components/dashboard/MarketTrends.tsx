"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";

const TREND_ITEMS = [
  {
    name: "iPhone 15 Pro",
    prices: [142000, 138000, 135000, 137000, 134000, 132000, 131000],
  },
  {
    name: "Samsung S24 Ultra",
    prices: [128000, 125000, 124000, 126000, 123000, 122000, 121000],
  },
  {
    name: "Rice (Najirshail)",
    prices: [72, 70, 71, 69, 68, 70, 68],
  },
];

const PERIODS = ["7d", "30d", "90d"] as const;

export function MarketTrends() {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>("7d");

  return (
    <Card title="Market Trends" description="Average price trends for highly searched items">
      <div className="mb-4 flex gap-2">
        {PERIODS.map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition",
              period === p
                ? "bg-primary text-white"
                : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
            )}
          >
            {p === "7d" ? "7 Days" : p === "30d" ? "30 Days" : "90 Days"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {TREND_ITEMS.map(({ name, prices }) => {
          const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
          const max = Math.max(...prices);
          const min = Math.min(...prices);

          return (
            <div
              key={name}
              className="rounded-lg border border-gray-200 p-4 dark:border-border-dark"
            >
              <p className="text-sm font-semibold">{name}</p>
              <p className="mt-1 text-lg font-bold text-primary">
                {formatCurrency(avg)}
              </p>
              <p className="text-xs text-muted">avg / {period}</p>

              <div className="mt-3 flex h-16 items-end gap-1">
                {prices.map((price, i) => {
                  const height = ((price - min) / (max - min || 1)) * 100;
                  return (
                    <div
                      key={i}
                      className="flex-1 rounded-t bg-primary/20 transition-all hover:bg-primary/40"
                      style={{ height: `${Math.max(height, 10)}%` }}
                      title={formatCurrency(price)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
