"use client";

import { useState, useRef } from "react";
import { X, MapPin, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";
import { submitPriceReport, uploadReceipt } from "@/lib/firestore";
import type { PriceType } from "@/types";

interface PostPriceModalProps {
  open: boolean;
  onClose: () => void;
}

const MARKETS = [
  "New Market, Dhaka",
  "Bashundhara City",
  "Multiplan Center",
  "Chittagong New Market",
  "Sylhet Zindabazar",
  "Rajshahi Shaheb Bazar",
];

export function PostPriceModal({ open, onClose }: PostPriceModalProps) {
  const { user, profile } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    productName: "",
    marketLocation: MARKETS[0],
    shopName: "",
    priceType: "negotiated" as PriceType,
    askingPrice: "",
    finalPrice: "",
    review: "",
  });
  const [photo, setPhoto] = useState<File | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setLoading(true);
    try {
      let photoUrl: string | undefined;
      if (photo) {
        photoUrl = await uploadReceipt(photo, user.uid);
      }
      await submitPriceReport({
        productName: form.productName,
        marketLocation: form.marketLocation,
        shopName: form.shopName || undefined,
        askingPrice: Number(form.askingPrice),
        finalPrice: Number(form.finalPrice),
        priceType: form.priceType,
        photoUrl,
        review: form.review || undefined,
        submittedBy: user.uid,
        submittedByName: profile.displayName,
        region: profile.primaryRegion,
      });
      onClose();
      setForm({
        productName: "",
        marketLocation: MARKETS[0],
        shopName: "",
        priceType: "negotiated",
        askingPrice: "",
        finalPrice: "",
        review: "",
      });
      setPhoto(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const useCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => setForm((f) => ({ ...f, marketLocation: "Current Location (GPS)" })),
        () => alert("Could not get location. Please select manually.")
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-gray-900">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold">Report Market Price</h2>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-gray-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="productName"
            label="Product Name"
            placeholder="e.g. iPhone 15 Pro 256GB"
            value={form.productName}
            onChange={(e) => setForm({ ...form, productName: e.target.value })}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Market / Location</label>
            <div className="flex gap-2">
              <select
                value={form.marketLocation}
                onChange={(e) => setForm({ ...form, marketLocation: e.target.value })}
                className="input-field flex-1"
              >
                {MARKETS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <Button type="button" variant="secondary" onClick={useCurrentLocation}>
                <MapPin className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <Input
            id="shopName"
            label="Shop Details (Optional)"
            placeholder="Shop name or stall number"
            value={form.shopName}
            onChange={(e) => setForm({ ...form, shopName: e.target.value })}
          />

          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Transaction Type</label>
            <div className="flex gap-3">
              {(["fixed", "negotiated"] as PriceType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm({ ...form, priceType: type })}
                  className={`flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium capitalize transition ${
                    form.priceType === type
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-gray-300 dark:border-border-dark"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              id="askingPrice"
              label="Asking Price (BDT)"
              type="number"
              placeholder="150000"
              value={form.askingPrice}
              onChange={(e) => setForm({ ...form, askingPrice: e.target.value })}
              required
            />
            <Input
              id="finalPrice"
              label="Final Paid Price (BDT)"
              type="number"
              placeholder="142000"
              value={form.finalPrice}
              onChange={(e) => setForm({ ...form, finalPrice: e.target.value })}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Photo / Receipt (Optional)</label>
            <div
              onClick={() => fileRef.current?.click()}
              className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-6 transition hover:border-primary dark:border-border-dark"
            >
              <Upload className="h-8 w-8 text-muted" />
              <p className="text-sm text-muted">
                {photo ? photo.name : "Click to upload product photo or receipt"}
              </p>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="review" className="block text-sm font-medium">
              Review / Bargaining Tips (Optional)
            </label>
            <textarea
              id="review"
              rows={3}
              className="input-field resize-none"
              placeholder="Share your bargaining experience..."
              value={form.review}
              onChange={(e) => setForm({ ...form, review: e.target.value })}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? "Submitting..." : "Submit Report"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
