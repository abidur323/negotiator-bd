"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import { getWalletBalance, getDonations } from "@/lib/firestore";
import type { DonationRecord } from "@/types";

export default function AdminWalletPage() {
  const [balance, setBalance] = useState(0);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [bal, dons] = await Promise.all([
          getWalletBalance(),
          getDonations()
        ]);
        // If there's no official balance document yet, we can fallback to summing donations
        const total = bal > 0 ? bal : dons.reduce((acc, d) => acc + d.amount, 0);
        setBalance(total);
        setDonations(dons);
      } catch (err) {
        console.error("Failed to load wallet data:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="text-2xl font-bold">Platform Wallet</h1>

        <Card>
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-emerald-100 p-4 dark:bg-emerald-900/30">
              <Wallet className="h-8 w-8 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-muted">Current Balance</p>
              <p className="text-3xl font-bold">{formatCurrency(balance)}</p>
            </div>
          </div>
        </Card>

        <Card title="Recent Transactions">
          {loading ? (
             <p className="py-8 text-center text-muted animate-pulse">Loading transactions...</p>
          ) : donations.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-32 border border-dashed border-gray-300 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900/50">
               <p className="text-sm text-gray-500">No transactions recorded yet.</p>
             </div>
          ) : (
            <div className="space-y-3 text-sm">
              {donations.map((tx) => (
                <div key={tx.id} className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-800 last:border-0 last:pb-0">
                  <div className="flex flex-col">
                    <span>Donation received — {tx.userName}</span>
                    <span className="text-xs text-muted">{tx.gateway.toUpperCase()}</span>
                  </div>
                  <span className="font-medium text-emerald-600">+{formatCurrency(tx.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
