"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Bell, ChevronDown, Settings, LogOut, User, ShieldAlert, PlusCircle } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/Button";
import { PostPriceModal } from "@/components/dashboard/PostPriceModal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore";
import { sendEmailVerification } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import type { AppNotification } from "@/types";
import { markNotificationAsRead } from "@/lib/firestore";
import { formatDistanceToNow } from "date-fns";

const toDate = (val: unknown): Date => {
  if (val && typeof (val as { toDate?: () => Date }).toDate === "function") return (val as { toDate: () => Date }).toDate();
  if (val instanceof Date) return val;
  return new Date();
};

export function TopNav() {
  const { profile, user, logout } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);

  const isVerifiedUser = profile?.isEmailVerified === true;

  useEffect(() => {
    if (user && profile && !isVerifiedUser) {
      if (!sessionStorage.getItem('verifyPromptShown')) {
        setShowVerifyModal(true);
        sessionStorage.setItem('verifyPromptShown', 'true');
      }
    }
  }, [user, profile, isVerifiedUser]);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // We only load audio on client side
    audioRef.current = new Audio("/notification.ogg");
  }, []);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
    
    let isInitialLoad = true;
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({
        id: d.id,
        ...d.data(),
        createdAt: toDate(d.data().createdAt)
      })) as AppNotification[];
      
      const unread = data.filter(n => !n.isRead).length;
      
      if (!isInitialLoad && snap.docChanges().some(change => change.type === "added")) {
        audioRef.current?.play().catch(console.warn);
      }
      
      setNotifications(data);
      setUnreadCount(unread);
      isInitialLoad = false;
    });
    
    return () => unsub();
  }, [user]);

  const displayNotifications = useMemo(() => {
    const list = [...notifications];
    if (user && !isVerifiedUser) {
      list.unshift({
        id: 'verify-system-notification',
        userId: user.uid,
        actorId: 'system',
        actorName: 'Negotiator BD',
        actorAvatarUrl: '',
        type: 'system',
        postId: 'verify-email',
        postTitle: 'Please verify your email address to unlock all features.',
        isRead: false,
        createdAt: new Date(),
      } as AppNotification);
    }
    return list;
  }, [notifications, user, isVerifiedUser]);

  const displayUnreadCount = unreadCount + (user && !isVerifiedUser ? 1 : 0);

  const handleNotifClick = (n: AppNotification) => {
    if (n.id === 'verify-system-notification') {
      setShowVerifyModal(true);
      setNotifOpen(false);
      return;
    }
    if (!n.isRead) markNotificationAsRead(n.id);
    setNotifOpen(false);
    router.push(`/?post=${n.postId}`);
  };

  const handleSendVerification = async () => {
    if (!auth.currentUser) return;
    setSendingEmail(true);
    try {
      await sendEmailVerification(auth.currentUser);
      alert("Verification email sent! Please check your inbox or spam folder.");
    } catch (error: unknown) {
      if (error instanceof Error && error.message.includes("auth/too-many-requests")) {
        alert("You have sent too many requests. Please wait a few minutes before trying again.");
      } else {
        alert("Error sending verification email: " + (error instanceof Error ? error.message : "Please try again later."));
      }
    } finally {
      setSendingEmail(false);
    }
  };

  const handleReloadUser = async () => {
    if (!auth.currentUser) return;
    try {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        alert("Your email has been successfully verified! Please refresh the page or wait a moment.");
        setShowVerifyModal(false);
        window.location.reload();
      } else {
        alert("Your email is still not verified. Please check your inbox and click the verification link.");
      }
    } catch (error: unknown) {
      alert("Error checking verification status: " + (error instanceof Error ? error.message : "Unknown error"));
    }
  };

  const getNotifText = (n: AppNotification) => {
    if (n.type === "system") return "";
    if (n.type === "upvote") return `upvoted your post`;
    if (n.type === "downvote") return `downvoted your post`;
    if (n.type === "comment") return `commented on your post`;
    if (n.type === "reply") return `replied to your comment`;
    return `interacted with you`;
  };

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

        <div className="relative flex items-center gap-1">
          <ThemeToggle />
          
          {user && (
            <button 
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Bell className="h-5 w-5" />
              {displayUnreadCount > 0 && (
                <span className="absolute top-1.5 right-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-900"></span>
              )}
            </button>
          )}
          
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-lg border border-gray-200 bg-white shadow-xl dark:border-border-dark dark:bg-gray-900 overflow-hidden">
              <div className="bg-gray-50 dark:bg-gray-800 p-3 border-b border-gray-200 dark:border-border-dark flex justify-between items-center">
                <h3 className="text-sm font-bold">Notifications</h3>
                {displayUnreadCount > 0 && <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">{displayUnreadCount} New</span>}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {displayNotifications.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400 p-6 text-center">No notifications yet</p>
                ) : (
                  displayNotifications.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => handleNotifClick(n)}
                      className={`flex gap-3 p-3 border-b border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition ${!n.isRead ? 'bg-primary/5 dark:bg-primary/5' : ''}`}
                    >
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                        {n.type === "system" ? (
                          <div className="flex h-full items-center justify-center font-bold text-red-500 text-sm bg-red-50 dark:bg-red-900/20">
                            !
                          </div>
                        ) : n.actorAvatarUrl ? (
                          <img src={n.actorAvatarUrl} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center font-bold text-gray-500 text-sm">
                            {n.actorName.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col flex-1">
                        <p className="text-sm text-gray-800 dark:text-gray-200">
                          <span className="font-bold">{n.actorName}</span> {getNotifText(n)}
                        </p>
                        <p className="text-xs font-semibold text-gray-500 mt-0.5 max-w-[200px] leading-relaxed">{n.postTitle}</p>
                        <span className="text-xs text-gray-400 mt-1">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                      </div>
                      {!n.isRead && <div className="h-2 w-2 rounded-full bg-primary mt-2"></div>}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button 
            size="sm"
            className="hidden sm:flex gap-1.5 px-3 py-1.5"
            onClick={() => {
              if (!user) {
                router.push("/auth/login");
              } else if (!isVerifiedUser) {
                setShowVerifyModal(true);
              } else {
                setModalOpen(true);
              }
            }}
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
    
    {/* Verify Email Modal */}
    {showVerifyModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="w-full max-w-sm bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden p-6 space-y-4 text-center border border-gray-200 dark:border-gray-800">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Verify Your Account</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            You must verify your email address before you can create posts on Negotiator BD.
          </p>
          <div className="pt-4 flex flex-col gap-2">
            <Button onClick={handleSendVerification} className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={sendingEmail}>
              {sendingEmail ? "Sending..." : "Send Verification Link"}
            </Button>
            <Button variant="secondary" onClick={handleReloadUser} className="w-full border-emerald-500 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-600 dark:text-emerald-500 dark:hover:bg-emerald-950">
              I&apos;ve Verified My Email
            </Button>
            <Button variant="ghost" onClick={() => setShowVerifyModal(false)} className="w-full text-gray-500">
              Maybe Later
            </Button>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
