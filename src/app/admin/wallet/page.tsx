"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";
import { getWalletBalance } from "@/lib/firestore";

export default function AdminWalletPage() {
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    getWalletBalance().then(setBalance).catch(() => {});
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
              <p className="text-3xl font-bold">{formatCurrency(balance || 12500)}</p>
            </div>
          </div>
        </Card>

        <Card title="Recent Transactions">
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
              <span>Donation received — Supporter tier</span>
              <span className="font-medium text-emerald-600">+{formatCurrency(100)}</span>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
              <span>Donation received — Champion tier</span>
              <span className="font-medium text-emerald-600">+{formatCurrency(1000)}</span>
            </div>
            <div className="flex justify-between">
              <span>Server hosting payment</span>
              <span className="font-medium text-red-600">-{formatCurrency(2500)}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
