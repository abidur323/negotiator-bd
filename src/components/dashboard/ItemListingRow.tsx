"use client";

import { ThumbsUp, MapPin, Store, Trash2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/utils";
import { voteOnReport, deletePriceReport } from "@/lib/firestore";
import type { PriceReport } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";

interface ItemListingRowProps {
  report: PriceReport;
  onDelete?: (id: string) => void;
}

export function ItemListingRow({ report, onDelete }: ItemListingRowProps) {
  const { user, profile } = useAuth();
  const [deleting, setDeleting] = useState(false);
  
  const canDelete = user?.uid === report.submittedBy || profile?.role === "admin";

  const handleVote = async () => {
    try {
      await voteOnReport(report.id);
    } catch {
      /* handled silently for demo */
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this report?")) return;
    setDeleting(true);
    try {
      await deletePriceReport(report.id);
      onDelete?.(report.id);
    } catch {
      alert("Failed to delete report.");
      setDeleting(false);
    }
  };

  return (
    <div className={`flex flex-col gap-3 rounded-lg border border-gray-200 p-4 transition hover:shadow-sm dark:border-border-dark sm:flex-row sm:items-center sm:justify-between ${deleting ? "opacity-50 pointer-events-none" : ""}`}>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <h4 className="font-semibold">{report.productName}</h4>
          <Badge
            variant={
              report.verificationStatus === "verified"
                ? "verified"
                : report.verificationStatus === "pending"
                  ? "pending"
                  : "rejected"
            }
          >
            {report.verificationStatus}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {report.marketLocation}
          </span>
          {report.shopName && (
            <span className="flex items-center gap-1">
              <Store className="h-3.5 w-3.5" />
              {report.shopName}
            </span>
          )}
          {report.purchaseUrl && (
            <a 
              href={report.purchaseUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-1 text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Online Link
            </a>
          )}
        </div>
      </div>

      <div className="flex items-center gap-6">
        {report.priceType === "negotiated" && (
          <div className="text-center">
            <p className="text-xs text-muted">Asking</p>
            <p className="font-semibold line-through opacity-60">
              {formatCurrency(report.askingPrice)}
            </p>
          </div>
        )}
        <div className="text-center">
          <p className="text-xs text-muted">
            {report.priceType === "negotiated" ? "Final" : "Fixed Price"}
          </p>
          <p className="text-lg font-bold text-emerald-600">
            {formatCurrency(report.finalPrice)}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleVote}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm transition hover:bg-gray-50 dark:border-border-dark dark:hover:bg-gray-800"
          >
            <ThumbsUp className="h-4 w-4" />
            {report.voteCount}
          </button>
          
          {canDelete && (
            <button
              onClick={handleDelete}
              className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-900/20"
              title="Delete report"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
