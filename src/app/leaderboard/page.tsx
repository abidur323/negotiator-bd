"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card } from "@/components/ui/Card";
import { getLeaderboard } from "@/lib/firestore";
import type { LeaderboardEntry } from "@/types";

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLeaderboard(undefined, 20)
      .then((data) => {
        setEntries(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <MainLayout>
      <div className="p-6">
        <div className="mx-auto max-w-2xl space-y-6">
          <h1 className="text-2xl font-bold">Leaderboard</h1>
          
          {loading ? (
            <p className="py-8 text-center text-muted animate-pulse">Loading top contributors...</p>
          ) : entries.length === 0 ? (
             <div className="flex h-40 flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-gray-500">No contributors yet.</p>
              <p className="text-sm text-gray-400">Post a price report to get your name on the board!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {entries.map((entry, i) => (
                <Card key={entry.uid}>
                  <div className="flex items-center gap-4">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                        i === 0
                          ? "bg-yellow-100 text-yellow-700"
                          : i === 1
                            ? "bg-gray-200 text-gray-700"
                            : i === 2
                              ? "bg-amber-100 text-amber-700"
                              : "bg-gray-100 dark:bg-gray-800"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="font-semibold">{entry.displayName}</p>
                        {entry.verifiedBadge && (
                          <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        )}
                      </div>
                      <p className="text-sm text-muted">@{entry.username}</p>
                    </div>
                    <span className="text-lg font-bold text-primary">
                      {entry.reputationPoints} pts
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
