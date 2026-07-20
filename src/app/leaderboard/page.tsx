"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card } from "@/components/ui/Card";
import { getLeaderboard } from "@/lib/firestore";
import type { LeaderboardEntry } from "@/types";

const DEMO: LeaderboardEntry[] = [
  { uid: "1", displayName: "Rahim Ahmed", username: "rahim_a", reputationPoints: 340, verifiedBadge: true },
  { uid: "2", displayName: "Fatima Khan", username: "fatima_k", reputationPoints: 285, verifiedBadge: true },
  { uid: "3", displayName: "Karim Uddin", username: "karim_u", reputationPoints: 210, verifiedBadge: false },
  { uid: "4", displayName: "Nusrat Jahan", username: "nusrat_j", reputationPoints: 195, verifiedBadge: true },
  { uid: "5", displayName: "Tanvir Hasan", username: "tanvir_h", reputationPoints: 178, verifiedBadge: false },
];

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>(DEMO);

  useEffect(() => {
    getLeaderboard(undefined, 20)
      .then((data) => { if (data.length) setEntries(data); })
      .catch(() => {});
  }, []);

  return (
    <MainLayout>
      <div className="p-6">
        <div className="mx-auto max-w-2xl space-y-6">
          <h1 className="text-2xl font-bold">Leaderboard</h1>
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
        </div>
      </div>
    </MainLayout>
  );
}
