import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { LeaderboardEntry } from "@/types";

interface LocalLeaderboardProps {
  entries: LeaderboardEntry[];
}

export function LocalLeaderboard({ entries }: LocalLeaderboardProps) {
  return (
    <Card title="Top Contributors">
      <div className="space-y-3">
        {entries.length === 0 && (
          <p className="text-sm text-muted">No contributors yet in this market.</p>
        )}
        {entries.map((entry, i) => (
          <div key={entry.uid} className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-xs font-bold dark:bg-gray-800">
              {i + 1}
            </span>
            <div className="flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold">{entry.displayName}</p>
                {entry.verifiedBadge && (
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                )}
              </div>
              <p className="text-xs text-muted">@{entry.username}</p>
            </div>
            <span className="text-sm font-bold text-primary">
              {entry.reputationPoints} pts
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
