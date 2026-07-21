/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { useAuth } from "@/contexts/AuthContext";
import { updateUserProfile, deleteUserAccount } from "@/lib/firestore";
import { compressImage } from "@/lib/utils";

const REGIONS = ["Dhaka", "Chittagong", "Sylhet", "Rajshahi", "Khulna", "Barishal", "Rangpur", "Mymensingh"];

export default function SettingsPage() {
  const { profile, user, logout, refreshProfile, resetPassword } = useAuth();
  const { theme, setTheme } = useTheme();
  const fileRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    username: "",
    displayName: "",
    bio: "",
    primaryRegion: "Dhaka",
    avatarUrl: "",
    notifications: {
      productAlerts: true,
      marketUpdates: true,
      moderationNotices: true,
    },
  });

  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        username: profile.username,
        displayName: profile.displayName,
        bio: profile.bio,
        primaryRegion: profile.primaryRegion,
        avatarUrl: profile.avatarUrl || "",
        notifications: profile.notifications,
      });
      setImgError(false); // Reset error state on profile load
    }
  }, [profile]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    setSaved(false);
    try {
      await updateUserProfile(user.uid, form);
      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setSaving(true);
      const base64 = await compressImage(file);
      setForm(prev => ({ ...prev, avatarUrl: base64 }));
      setImgError(false); // Reset error state on new image
    } catch {
      alert("Failed to process image.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user || !confirm("Are you sure? This action cannot be undone.")) return;
    await deleteUserAccount(user.uid);
    await logout();
  };

  const handleChangePassword = async () => {
    if (!profile?.email) {
      alert("No email associated with this account.");
      return;
    }
    try {
      await resetPassword(profile.email);
      alert("A password reset link has been sent to your email.");
    } catch (err: unknown) {
      alert("Failed to send password reset email: " + (err instanceof Error ? err.message : "Unknown error"));
    }
  };

  return (
    <MainLayout>
      <div className="p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-muted">Manage your account and platform preferences</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card title="Public Profile">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-primary text-2xl font-bold text-white">
                    {form.avatarUrl && !imgError ? (
                      <img 
                        src={form.avatarUrl} 
                        alt="" 
                        className="h-full w-full object-cover" 
                        onError={() => setImgError(true)} 
                      />
                    ) : (
                      form.displayName.charAt(0) || "U"
                    )}
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()} disabled={saving}>
                    {saving ? "Processing..." : "Change Avatar"}
                  </Button>
                  <input 
                    type="file" 
                    ref={fileRef} 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleAvatarChange} 
                  />
                </div>
                <Input
                  id="username"
                  label="Username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                />
                <Input
                  id="displayName"
                  label="Display Name"
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                />
                <div className="space-y-1.5">
                  <label htmlFor="bio" className="block text-sm font-medium">Bio</label>
                  <textarea
                    id="bio"
                    rows={3}
                    className="input-field resize-none"
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  />
                </div>
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                  <p className="text-sm font-medium">Contribution Overview</p>
                  <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted">Reputation</p>
                      <p className="text-lg font-bold">{profile?.reputationPoints ?? 0} pts</p>
                    </div>
                    <div>
                      <p className="text-muted">Verified Reports</p>
                      <p className="text-lg font-bold">{profile?.verifiedReports ?? 0}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Button onClick={handleSaveProfile} disabled={saving}>
                    {saving ? "Saving..." : "Save Profile"}
                  </Button>
                  {saved && <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">✅ Saved successfully!</span>}
                </div>
              </div>
            </Card>

            <Card title="Account & Security">
              <div className="space-y-4">
                <Input id="email" label="Email" type="email" value={profile?.email ?? ""} readOnly />
                <Input id="phone" label="Phone" type="tel" placeholder="+880 1XXX-XXXXXX" />
                <Toggle label="Multi-Factor Authentication" checked={false} onChange={() => {}} />
                <Button variant="secondary" onClick={handleChangePassword}>Change Password</Button>
              </div>
            </Card>

            <Card title="Regional Preferences">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Primary Region</label>
                <select
                  value={form.primaryRegion}
                  onChange={(e) => setForm({ ...form, primaryRegion: e.target.value })}
                  className="input-field"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <p className="text-xs text-muted">Tailors local dashboard trends to your region</p>
              </div>
            </Card>

            <Card title="Notifications">
              <div className="space-y-4">
                <Toggle
                  label="Product Alerts"
                  checked={form.notifications.productAlerts}
                  onChange={(v) =>
                    setForm({ ...form, notifications: { ...form.notifications, productAlerts: v } })
                  }
                />
                <Toggle
                  label="Market Updates"
                  checked={form.notifications.marketUpdates}
                  onChange={(v) =>
                    setForm({ ...form, notifications: { ...form.notifications, marketUpdates: v } })
                  }
                />
                <Toggle
                  label="Moderation Notices"
                  checked={form.notifications.moderationNotices}
                  onChange={(v) =>
                    setForm({ ...form, notifications: { ...form.notifications, moderationNotices: v } })
                  }
                />
              </div>
            </Card>

            <Card title="Appearance & Account" className="md:col-span-2">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <Toggle
                  label="Dark Mode"
                  checked={theme === "dark"}
                  onChange={(v) => setTheme(v ? "dark" : "light")}
                />
                <div className="flex gap-3">
                  <Button variant="secondary" onClick={logout}>Logout</Button>
                  <Button variant="danger" onClick={handleDeleteAccount}>Delete Account</Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
