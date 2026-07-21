"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { MarketTrends } from "@/components/dashboard/MarketTrends";
import { ItemListingRow } from "@/components/dashboard/ItemListingRow";
import { LocalLeaderboard } from "@/components/dashboard/LocalLeaderboard";
import { PostPriceModal } from "@/components/dashboard/PostPriceModal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import {
  getPlatformMetrics,
  getPriceReports,
  getLeaderboard,
} from "@/lib/firestore";
import type { PriceReport, LeaderboardEntry } from "@/types";

export function Dashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<"verified" | "pending">("verified");
  const [modalOpen, setModalOpen] = useState(false);
  const [metrics, setMetrics] = useState({ activeMembers: 0, totalPriceReports: 0 });
  const [reports, setReports] = useState<PriceReport[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [m, r, l] = await Promise.all([
          getPlatformMetrics(),
          getPriceReports(),
          getLeaderboard("Dhaka"),
        ]);
        if (m.activeMembers > 0) setMetrics(m);
        if (r.length > 0) setReports(r);
        if (l.length > 0) setLeaderboard(l);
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
      <div className="p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Market Hub</h1>
            <p className="text-muted">Real prices from real people across Bangladesh</p>
          </div>

          <MetricCards
            activeMembers={metrics.activeMembers}
            totalPriceReports={metrics.totalPriceReports}
          />

          <MarketTrends reports={reports} />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="flex gap-2 border-b border-gray-200 dark:border-border-dark">
                {(["verified", "pending"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={cn(
                      "border-b-2 px-4 py-2.5 text-sm font-medium transition",
                      tab === t
                        ? "border-primary text-primary"
                        : "border-transparent text-muted hover:text-gray-900 dark:hover:text-gray-200"
                    )}
                  >
                    {t === "verified" ? "Verified Results" : "Unverified Submissions"}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {!loading && filtered.length === 0 && (
                  <p className="py-8 text-center text-muted">
                    No {tab} reports yet. Be the first to post a price!
                  </p>
                )}
                {loading && (
                  <p className="py-8 text-center text-muted animate-pulse">
                    Loading reports...
                  </p>
                )}
                {filtered.map((report) => (
                  <ItemListingRow key={report.id} report={report} />
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <LocalLeaderboard entries={leaderboard} />
              <Button
                className="w-full gap-2 py-3 text-base"
                onClick={() => user ? setModalOpen(true) : router.push("/auth/login")}
              >
                <PlusCircle className="h-5 w-5" />
                Post a Price
              </Button>
            </div>
          </div>
        </div>
      </div>

      <PostPriceModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </MainLayout>
  );
}
