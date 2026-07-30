"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { updateUserProfile } from "@/lib/firestore";
import { useAuth } from "@/contexts/AuthContext";

interface RechargeModalProps {
  onClose: () => void;
}

const PACKAGES = [
  { amount: 500, price: "৳50" },
  { amount: 1000, price: "৳90" },
  { amount: 2000, price: "৳170" },
  { amount: 10000, price: "৳800" },
];

export function RechargeModal({ onClose }: RechargeModalProps) {
  const { user, profile, refreshProfile } = useAuth();
  const [selectedPkg, setSelectedPkg] = useState<number | null>(null);
  const [step, setStep] = useState<"select" | "payment" | "success">("select");
  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || selectedPkg === null) return;
    setLoading(true);
    
    // Simulate network delay for dummy payment gateway
    setTimeout(async () => {
      try {
        const newCoins = (profile.coins || 0) + selectedPkg;
        await updateUserProfile(user.uid, { coins: newCoins });
        await refreshProfile();
        setStep("success");
      } catch (err) {
        alert("Payment failed simulation.");
      } finally {
        setLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-800 p-6 space-y-6">
        {step === "select" && (
          <>
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Recharge Coins</h2>
              <p className="text-gray-500">Select a package to continue</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {PACKAGES.map((pkg) => (
                <button
                  key={pkg.amount}
                  onClick={() => setSelectedPkg(pkg.amount)}
                  className={`p-4 rounded-xl border-2 transition text-center flex flex-col items-center justify-center gap-2 ${
                    selectedPkg === pkg.amount 
                      ? "border-primary bg-primary/5" 
                      : "border-gray-200 dark:border-gray-700 hover:border-primary/50"
                  }`}
                >
                  <span className="text-2xl font-bold text-amber-500">{pkg.amount}</span>
                  <span className="text-sm font-medium text-gray-500">{pkg.price}</span>
                </button>
              ))}
            </div>
            <div className="flex gap-2 justify-end mt-6">
              <Button variant="secondary" onClick={onClose}>Cancel</Button>
              <Button disabled={!selectedPkg} onClick={() => setStep("payment")}>
                Continue to Payment
              </Button>
            </div>
          </>
        )}

        {step === "payment" && (
          <form onSubmit={handlePayment} className="space-y-6">
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-pink-600 rounded-full flex items-center justify-center mb-4">
                <span className="text-white font-bold text-xl">bKash</span>
              </div>
              <h2 className="text-xl font-bold mb-1">Dummy Payment Gateway</h2>
              <p className="text-sm text-gray-500">
                Purchasing {selectedPkg} Coins for {PACKAGES.find(p => p.amount === selectedPkg)?.price}
              </p>
            </div>
            <div className="bg-pink-50 dark:bg-pink-900/10 p-4 rounded-lg space-y-4">
              <Input
                label="bKash Account Number"
                placeholder="e.g 017XXXXXXXX"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                required
              />
              <Input
                label="bKash PIN"
                type="password"
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="secondary" onClick={() => setStep("select")} disabled={loading}>
                Back
              </Button>
              <Button type="submit" disabled={loading || !mobile || !pin} className="bg-pink-600 hover:bg-pink-700">
                {loading ? "Processing..." : "Confirm Payment"}
              </Button>
            </div>
          </form>
        )}

        {step === "success" && (
          <div className="text-center py-6 space-y-4">
            <div className="mx-auto w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4 text-3xl">
              ✓
            </div>
            <h2 className="text-2xl font-bold">Payment Successful!</h2>
            <p className="text-gray-500">You have successfully recharged {selectedPkg} coins.</p>
            <Button onClick={onClose} className="w-full mt-4">Close</Button>
          </div>
        )}
      </div>
    </div>
  );
}
