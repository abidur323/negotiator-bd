"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getAllUsers, updateUserProfile, deleteUserAccount } from "@/lib/firestore";
import type { UserProfile, UserRole } from "@/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const changeRole = async (uid: string, role: UserRole) => {
    try {
      await updateUserProfile(uid, { role } as Partial<UserProfile>);
      setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u)));
    } catch (err) {
      console.error("Failed to change role", err);
      alert("Failed to change role");
    }
  };

  const handleSuspend = async (uid: string, isCurrentlySuspended: boolean) => {
    try {
      if (isCurrentlySuspended) {
        // Unsuspend
        await updateUserProfile(uid, { isSuspended: false, suspendedUntil: null } as Partial<UserProfile>);
        setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, isSuspended: false, suspendedUntil: null } : u)));
      } else {
        // Suspend for 7 days
        const until = new Date();
        until.setDate(until.getDate() + 7);
        await updateUserProfile(uid, { isSuspended: true, suspendedUntil: until } as Partial<UserProfile>);
        setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, isSuspended: true, suspendedUntil: until } : u)));
      }
    } catch (err) {
      console.error("Failed to suspend user", err);
      alert("Failed to suspend user");
    }
  };

  const handleDelete = async (uid: string) => {
    if (!window.confirm("Are you sure you want to PERMANENTLY delete this user's profile? They will lose all access.")) {
      return;
    }
    
    try {
      await deleteUserAccount(uid);
      setUsers((prev) => prev.filter((u) => u.uid !== uid));
    } catch (err) {
      console.error("Failed to delete user", err);
      alert("Failed to delete user");
    }
  };

  return (
    <div className="p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <h1 className="text-2xl font-bold">User Management</h1>
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left dark:border-border-dark">
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Change Role</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                   <tr>
                     <td colSpan={5} className="py-8 text-center text-muted animate-pulse">Loading users...</td>
                   </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => {
                    const suspended = user.isSuspended && user.suspendedUntil && new Date(user.suspendedUntil) > new Date();
                    return (
                      <tr key={user.uid} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                        <td className="py-3">
                          <p className="font-medium">{user.displayName}</p>
                          <p className="text-xs text-muted">{user.email}</p>
                        </td>
                        <td className="py-3">
                          <Badge variant={user.role === "admin" ? "verified" : "default"}>
                            {user.role}
                          </Badge>
                        </td>
                        <td className="py-3">
                          {suspended ? (
                            <Badge variant="rejected">Suspended</Badge>
                          ) : (
                            <Badge variant="verified">Active</Badge>
                          )}
                        </td>
                        <td className="py-3">
                          <div className="flex gap-1">
                            <select 
                              value={user.role} 
                              onChange={(e) => changeRole(user.uid, e.target.value as UserRole)}
                              className="text-xs rounded border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-2 py-1 outline-none"
                            >
                              <option value="member">Member</option>
                              <option value="moderator">Moderator</option>
                              <option value="admin">Admin</option>
                            </select>
                          </div>
                        </td>
                        <td className="py-3">
                          <div className="flex gap-2">
                            <Button 
                              variant={suspended ? "primary" : "secondary"} 
                              size="sm" 
                              onClick={() => handleSuspend(user.uid, !!suspended)}
                            >
                              {suspended ? "Unsuspend" : "Suspend (7d)"}
                            </Button>
                            <Button 
                              variant="danger" 
                              size="sm" 
                              onClick={() => handleDelete(user.uid)}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
