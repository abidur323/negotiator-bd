"use client";

import { useState, useRef } from "react";
import { X, MapPin, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/contexts/AuthContext";
import { submitPriceReport } from "@/lib/firestore";
import type { PriceType } from "@/types";

interface PostPriceModalProps {
  open: boolean;
  onClose: () => void;
}



export function PostPriceModal({ open, onClose }: PostPriceModalProps) {
  const { user, profile } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    productName: "",
    district: "",
    subDistrict: "",
    city: "",
    postOffice: "",
    shopName: "",
    priceType: "negotiated" as PriceType,
    askingPrice: "",
    finalPrice: "",
    review: "",
  });
  const [photo, setPhoto] = useState<File | null>(null);

  if (!open) return null;

  const DISTRICTS = ["Dhaka", "Chittagong", "Sylhet", "Rajshahi", "Khulna", "Barishal", "Rangpur", "Mymensingh", "Comilla", "Gazipur", "Narayanganj"];
  const SUB_DISTRICTS = ["Mirpur", "Gulshan", "Uttara", "Dhanmondi", "Badda", "Mohammadpur", "Paltan", "Motijheel"];

  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          
          // Compress to JPEG with 0.6 quality to ensure it fits in Firestore's 1MB limit
          resolve(canvas.toDataURL("image/jpeg", 0.6));
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    
    const loc = [form.postOffice, form.city, form.subDistrict, form.district].filter(Boolean).join(", ");
    if (!loc) {
      alert("Please provide at least a City and District.");
      return;
    }

    setLoading(true);
    try {
      let photoUrl: string | undefined;
      if (photo) {
        // Core fix: Bypass Firebase Storage completely to avoid any configuration/bucket errors.
        photoUrl = await compressImage(photo);
      }
      
      const askP = form.priceType === "fixed" ? Number(form.finalPrice) : Number(form.askingPrice);

      await submitPriceReport({
        productName: form.productName,
        marketLocation: loc,
        shopName: form.shopName || undefined,
        askingPrice: askP,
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
        district: "",
        subDistrict: "",
        city: "",
        postOffice: "",
        shopName: "",
        priceType: "negotiated",
        askingPrice: "",
        finalPrice: "",
        review: "",
      });
      setPhoto(null);
    } catch (err) {
      console.error(err);
      
      // Delay the alert slightly so React has time to re-render the button state
      setTimeout(() => {
        alert("Failed to submit report: " + (err instanceof Error ? err.message : "Unknown error"));
      }, 50);
    } finally {
      setLoading(false);
    }
  };

  const useCurrentLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
            const data = await res.json();
            const addr = data.address || {};
            setForm((f) => ({
              ...f,
              district: addr.state_district || addr.county || "",
              subDistrict: addr.city_district || addr.suburb || addr.town || "",
              city: addr.city || addr.village || "",
              postOffice: addr.postcode || "",
            }));
          } catch (e) {
            alert("Failed to reverse geocode location.");
          } finally {
            setLoading(false);
          }
        },
        () => {
          alert("Could not get location. Please select manually.");
          setLoading(false);
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handlePriceChange = (field: "askingPrice" | "finalPrice", val: string) => {
    // Only allow numbers, strip everything else
    const numericVal = val.replace(/[^0-9]/g, "");
    setForm({ ...form, [field]: numericVal });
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
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium">Market / Location</label>
              <Button type="button" variant="secondary" size="sm" className="h-8 gap-1" onClick={useCurrentLocation} disabled={loading}>
                <MapPin className="h-3 w-3" /> Auto-fill GPS
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input 
                placeholder="District *" 
                list="district-list"
                value={form.district} 
                onChange={(e) => setForm({ ...form, district: e.target.value })} 
                required 
              />
              <datalist id="district-list">
                {DISTRICTS.map((d) => <option key={d} value={d} />)}
              </datalist>

              <Input 
                placeholder="City / Area *" 
                value={form.city} 
                onChange={(e) => setForm({ ...form, city: e.target.value })} 
                required 
              />
              
              <Input 
                placeholder="Sub-district (Optional)" 
                list="subdistrict-list"
                value={form.subDistrict} 
                onChange={(e) => setForm({ ...form, subDistrict: e.target.value })} 
              />
              <datalist id="subdistrict-list">
                {SUB_DISTRICTS.map((d) => <option key={d} value={d} />)}
              </datalist>

              <Input 
                placeholder="Post Office (Optional)" 
                value={form.postOffice} 
                onChange={(e) => setForm({ ...form, postOffice: e.target.value })} 
              />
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
            {form.priceType === "negotiated" && (
              <Input
                id="askingPrice"
                label="Asking Price (BDT)"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="150000"
                value={form.askingPrice}
                onChange={(e) => handlePriceChange("askingPrice", e.target.value)}
                required
              />
            )}
            <div className={form.priceType === "fixed" ? "col-span-2" : ""}>
              <Input
                id="finalPrice"
                label={form.priceType === "fixed" ? "Fixed Price (BDT)" : "Final Paid Price (BDT)"}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="142000"
                value={form.finalPrice}
                onChange={(e) => handlePriceChange("finalPrice", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Photo / Receipt (Optional)</label>
            {!photo ? (
              <div
                onClick={() => fileRef.current?.click()}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-gray-300 p-6 transition hover:border-primary dark:border-border-dark"
              >
                <Upload className="h-8 w-8 text-muted" />
                <p className="text-sm text-muted">Click to upload product photo or receipt</p>
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50 p-2 dark:border-border-dark dark:bg-gray-800">
                <img src={URL.createObjectURL(photo)} alt="Preview" className="max-h-40 w-full object-contain rounded-md" />
                <Button 
                  type="button" 
                  variant="danger" 
                  size="sm" 
                  className="absolute right-4 top-4"
                  onClick={() => setPhoto(null)}
                >
                  Remove
                </Button>
              </div>
            )}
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
