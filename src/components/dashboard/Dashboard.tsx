"use client";

import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { MainLayout } from "@/components/layout/MainLayout";
import { MarketTrends } from "@/components/dashboard/MarketTrends";
import { PostCard } from "@/components/dashboard/PostCard";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import type { PriceReport } from "@/types";

const toDate = (val: unknown): Date => {
  if (val && typeof (val as { toDate?: () => Date }).toDate === "function") return (val as { toDate: () => Date }).toDate();
  if (val instanceof Date) return val;
  return new Date();
};

export function Dashboard() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("q")?.toLowerCase() || "";
  
  const [reports, setReports] = useState<PriceReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPending, setShowPending] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "priceReports"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: toDate(d.data().createdAt),
      })) as PriceReport[];
      setReports(data);
      setLoading(false);
    }, (error) => {
      console.error("Failed to load real-time reports:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Compute visibility
  const myPendingCount = reports.filter(r => r.submittedBy === user?.uid && r.verificationStatus === "pending").length;
  
  // Auto-switch away from pending if we have 0 pending
  useEffect(() => {
    if (myPendingCount === 0 && showPending) {
      setShowPending(false);
    }
  }, [myPendingCount, showPending]);

  const filtered = useMemo(() => {
    let result = reports;

    // Filter by verification status (guests/users only see verified, unless checking their own pending)
    if (showPending && user) {
      result = result.filter(r => r.submittedBy === user.uid && r.verificationStatus === "pending");
    } else {
      result = result.filter(r => r.verificationStatus === "verified");
    }

    // Filter by search query
    if (searchQuery) {
      result = result.filter(r => {
        const prod = r.productName.toLowerCase();
        const loc = r.marketLocation.toLowerCase();
        const shop = (r.shopName || "").toLowerCase();
        return prod.includes(searchQuery) || loc.includes(searchQuery) || shop.includes(searchQuery);
      });
    }

    return result;
  }, [reports, showPending, user, searchQuery]);

  return (
    <MainLayout>
      <div className="bg-gray-100 min-h-screen dark:bg-black/95">
        <div className="mx-auto flex max-w-[1200px] gap-6 p-4 sm:p-6 justify-center">
          
          {/* Center Feed */}
          <div className="flex w-full max-w-[700px] flex-col gap-4">
            
            {/* Search Result Header */}
            {searchQuery && (
              <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-border-dark dark:bg-gray-900">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Search results for: <span className="font-bold text-gray-900 dark:text-white">&quot;{searchQuery}&quot;</span>
                </p>
              </div>
            )}

            {/* Sorting Tabs (Only show if user has pending posts) */}
            {myPendingCount > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 shadow-sm dark:border-border-dark dark:bg-gray-900">
                <button
                  onClick={() => setShowPending(false)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-bold transition",
                    !showPending
                      ? "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white"
                      : "text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  )}
                >
                  Verified Posts
                </button>
                <button
                  onClick={() => setShowPending(true)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-bold transition flex items-center gap-2",
                    showPending
                      ? "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-500"
                      : "text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  )}
                >
                  My Pending Posts
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[10px] text-white">
                    {myPendingCount}
                  </span>
                </button>
              </div>
            )}

            {/* Post Feed */}
            <div className="flex flex-col gap-4">
              {!loading && filtered.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white py-16 shadow-sm dark:border-border-dark dark:bg-gray-900">
                  <p className="text-gray-500">
                    {searchQuery ? "No posts match your search." : (showPending ? "You have no pending posts." : "No verified reports yet. Be the first to post!")}
                  </p>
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
                  onDelete={() => {}} // Deletions handled by onSnapshot now!
                />
              ))}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="hidden w-[350px] shrink-0 flex-col gap-4 xl:flex">
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-border-dark dark:bg-gray-900 overflow-hidden">
              <div className="bg-gray-50 p-4 border-b border-gray-100 dark:bg-gray-800/50 dark:border-border-dark">
                <h2 className="font-bold text-gray-900 dark:text-white">Community Market Trends</h2>
                <p className="text-xs text-gray-500 mt-1">Average verified prices over time</p>
              </div>
              <div className="p-4">
                <MarketTrends reports={reports.filter(r => r.verificationStatus === "verified")} />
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
