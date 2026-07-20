"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { getPriceReports, moderateReport } from "@/lib/firestore";
import type { PriceReport } from "@/types";

export default function AdminReviewsPage() {
  const [reports, setReports] = useState<PriceReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPending();
  }, []);

  async function loadPending() {
    setLoading(true);
    try {
      const pending = await getPriceReports("pending");
      setReports(pending);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleModerate(report: PriceReport, action: "verified" | "rejected") {
    try {
      await moderateReport(report.id, action, report.submittedBy);
      // Remove from list
      setReports((prev) => prev.filter((r) => r.id !== report.id));
    } catch (err) {
      console.error("Moderation failed", err);
      alert("Failed to moderate report.");
    }
  }

  return (
    <div className="p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <h1 className="text-2xl font-bold">Review Moderation</h1>
        <Card>
          {loading ? (
             <p className="py-8 text-center text-muted animate-pulse">Loading pending reports...</p>
          ) : reports.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-48 border border-dashed border-gray-300 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900/50">
               <p className="text-gray-500 font-medium">No pending reports.</p>
               <p className="text-sm text-gray-400 mt-1">All caught up! New price submissions will appear here for review.</p>
             </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4 dark:border-border-dark sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold">{report.productName} — BDT {report.finalPrice || report.askingPrice}</p>
                    <p className="text-sm text-muted">by {report.submittedByName} at {report.marketLocation}</p>
                    {report.review && <p className="mt-2 text-sm italic">&quot;{report.review}&quot;</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleModerate(report, "verified")}>Approve</Button>
                    <Button variant="danger" size="sm" onClick={() => handleModerate(report, "rejected")}>Reject</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
