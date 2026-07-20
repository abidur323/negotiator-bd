"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";
import { getPriceReports, moderateReport } from "@/lib/firestore";
import type { PriceReport } from "@/types";

export default function AdminModerationPage() {
  const [reports, setReports] = useState<PriceReport[]>([]);

  useEffect(() => {
    getPriceReports("pending").then(setReports).catch(() => {});
  }, []);

  const handleModerate = async (id: string, submitterId: string, status: "verified" | "rejected") => {
    await moderateReport(id, status, submitterId);
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <h1 className="text-2xl font-bold">Item & Price Moderation</h1>
        <Card>
          <div className="space-y-4">
            {reports.length === 0 && (
              <p className="py-8 text-center text-muted">No pending reports to moderate.</p>
            )}
            {reports.map((report) => (
              <div
                key={report.id}
                className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4 dark:border-border-dark sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{report.productName}</p>
                    <Badge variant="pending">pending</Badge>
                  </div>
                  <p className="text-sm text-muted">
                    {report.marketLocation} · by {report.submittedByName}
                  </p>
                  <p className="text-sm">
                    {formatCurrency(report.askingPrice)} → {formatCurrency(report.finalPrice)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleModerate(report.id, report.submittedBy, "verified")}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleModerate(report.id, report.submittedBy, "rejected")}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
