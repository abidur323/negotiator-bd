"use client";

import { useEffect, useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { MarketTrends } from "@/components/dashboard/MarketTrends";
import { PostCard } from "@/components/dashboard/PostCard";
import { cn } from "@/lib/utils";
import { getPriceReports } from "@/lib/firestore";
import type { PriceReport } from "@/types";

export function Dashboard() {
  const [tab, setTab] = useState<"verified" | "pending">("verified");
  const [reports, setReports] = useState<PriceReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const r = await getPriceReports();
        if (r.length > 0) setReports(r);
      } catch (e) {
        console.error("Failed to load dashboard data:", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = reports.filter((r) =>
    tab === "verified"
      ? r.verificationStatus === "verified"
      : r.verificationStatus === "pending"
  );

  return (
    <MainLayout>
      <div className="bg-gray-100 min-h-screen dark:bg-black/95">
        <div className="mx-auto flex max-w-[1200px] gap-6 p-4 sm:p-6 justify-center">
          
          {/* Center Feed */}
          <div className="flex w-full max-w-[700px] flex-col gap-4">
            
            {/* Sorting Tabs (Reddit style Hot/New equivalent) */}
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 shadow-sm dark:border-border-dark dark:bg-gray-900">
              {(["verified", "pending"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-bold transition",
                    tab === t
                      ? "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white"
                      : "text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  )}
                >
                  {t === "verified" ? "Verified" : "Pending Verification"}
                </button>
              ))}
            </div>

            {/* Post Feed */}
            <div className="flex flex-col gap-4">
              {!loading && filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white py-16 shadow-sm dark:border-border-dark dark:bg-gray-900">
                  <p className="text-gray-500">No {tab} reports yet. Be the first to post!</p>
                </div>
              )}
              {loading && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white py-16 shadow-sm dark:border-border-dark dark:bg-gray-900">
                  <p className="animate-pulse text-gray-500">Loading feed...</p>
                </div>
              )}
              {filtered.map((report) => (
                <PostCard 
                  key={report.id} 
                  report={report} 
                  onDelete={(id) => setReports(prev => prev.filter(r => r.id !== id))}
                />
              ))}
            </div>
          </div>

          {/* Right Sidebar (Reddit style Community Info / Trends) */}
          <div className="hidden w-[350px] shrink-0 flex-col gap-4 xl:flex">
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-border-dark dark:bg-gray-900 overflow-hidden">
              <div className="bg-gray-50 p-4 border-b border-gray-100 dark:bg-gray-800/50 dark:border-border-dark">
                <h2 className="font-bold text-gray-900 dark:text-white">Community Market Trends</h2>
                <p className="text-xs text-gray-500 mt-1">Average verified prices over time</p>
              </div>
              <div className="p-4">
                <MarketTrends reports={reports.filter(r => r.verificationStatus !== "rejected")} />
              </div>
            </div>
            
            <div className="rounded-xl border border-gray-200 bg-white p-4 text-xs text-gray-500 shadow-sm dark:border-border-dark dark:bg-gray-900">
              <p>Negotiator BD © 2026. Empowering smart purchases across Bangladesh.</p>
            </div>
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
