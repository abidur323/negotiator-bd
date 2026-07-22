/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Bell, ChevronDown, Settings, LogOut, User, ShieldAlert, PlusCircle } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { PostPriceModal } from "@/components/dashboard/PostPriceModal";

export function TopNav() {
  const { profile, user, logout } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [imgError, setImgError] = useState(false);

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-border-dark dark:bg-gray-900/80">
      <div className="flex h-16 items-center gap-4 px-6">
        <Link href="/">
          <Logo size="sm" />
        </Link>

        <form onSubmit={(e) => { e.preventDefault(); router.push(`/?q=${encodeURIComponent(search)}`); }} className="relative mx-auto max-w-xl flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            placeholder="Search product, market, or shop details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field !pl-10"
          />
        </form>

        <div className="relative">
          <button 
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <Bell className="h-5 w-5" />
          </button>
          
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-lg border border-gray-200 bg-white py-4 shadow-lg dark:border-border-dark dark:bg-gray-900 text-center">
               <p className="text-sm text-gray-500 dark:text-gray-400">No new notifications</p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button 
            size="sm"
            className="hidden sm:flex gap-1.5 px-3 py-1.5"
            onClick={() => user ? setModalOpen(true) : router.push("/auth/login")}
          >
            <PlusCircle className="h-4 w-4" />
            <span className="text-sm">Post a Price</span>
          </Button>
        </div>

        <div className="relative">
          {!user ? (
            <Link 
              href="/auth/login" 
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
            >
              <User className="h-4 w-4" /> Log In
            </Link>
          ) : (
            <>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-primary text-sm font-semibold text-white">
                  {profile?.avatarUrl && !imgError ? (
                    <img 
                      src={profile.avatarUrl} 
                      alt="" 
                      className="h-full w-full object-cover" 
                      onError={() => setImgError(true)} 
                    />
                  ) : (
                    profile?.displayName?.charAt(0) ?? "U"
                  )}
                </div>
                <ChevronDown className="h-4 w-4 text-muted" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-border-dark dark:bg-gray-900">
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
                    onClick={() => setMenuOpen(false)}
                  >
                    <User className="h-4 w-4" /> Profile
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Settings className="h-4 w-4" /> Settings
                  </Link>
                  {profile?.role === "admin" && (
                    <Link
                      href="/admin/settings"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-emerald-600 hover:bg-gray-50 dark:hover:bg-gray-800"
                      onClick={() => setMenuOpen(false)}
                    >
                      <ShieldAlert className="h-4 w-4" /> Admin Settings
                    </Link>
                  )}
                  <hr className="my-1 border-gray-200 dark:border-border-dark" />
                  <button
                    onClick={() => { logout(); setMenuOpen(false); }}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </header>
    <PostPriceModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
