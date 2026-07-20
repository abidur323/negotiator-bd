"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getAllUsers, updateUserProfile } from "@/lib/firestore";
import type { UserProfile, UserRole } from "@/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);

  useEffect(() => {
    getAllUsers().then(setUsers).catch(() => {});
  }, []);

  const changeRole = async (uid: string, role: UserRole) => {
    await updateUserProfile(uid, { role });
    setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role } : u)));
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
                  <th className="pb-3 font-medium">Email</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Reputation</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted">
                      No users yet. Users appear here after registration.
                    </td>
                  </tr>
                )}
                {users.map((user) => (
                  <tr key={user.uid} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-3 font-medium">{user.displayName}</td>
                    <td className="py-3 text-muted">{user.email}</td>
                    <td className="py-3">
                      <Badge variant={user.role === "admin" ? "verified" : "default"}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="py-3">{user.reputationPoints} pts</td>
                    <td className="py-3">
                      <div className="flex gap-2">
                        {(["member", "moderator", "admin"] as UserRole[]).map((role) => (
                          <Button
                            key={role}
                            variant={user.role === role ? "primary" : "ghost"}
                            size="sm"
                            onClick={() => changeRole(user.uid, role)}
                          >
                            {role}
                          </Button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
