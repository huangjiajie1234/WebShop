"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { UserRole } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ownerAssignableRoles, roleLabels } from "@/lib/permissions";

type UserRow = {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  createdAt: string;
};

export default function AdminUserList({
  users,
  currentUserId,
}: {
  users: UserRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const updateRole = async (id: string, role: "USER" | "ADMIN") => {
    setLoadingId(id);
    try {
      const response = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        alert(data.error || "更新失败");
        return;
      }
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("更新失败");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-600">
        所有者可将他人设为普通用户或管理员，不能授予或修改所有者权限。变更后需重新登录生效。
      </p>
      <div className="space-y-3">
        {users.map((user) => (
          <Card key={user.id}>
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="truncate font-medium text-neutral-900">{user.email}</div>
                {user.name && (
                  <div className="text-sm text-neutral-600">{user.name}</div>
                )}
                <div className="text-xs text-neutral-500">
                  注册于 {new Date(user.createdAt).toLocaleString("zh-CN")}
                  {user.id === currentUserId ? " · 当前账号" : ""}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor={`role-${user.id}`} className="text-sm text-neutral-500">
                  权限
                </Label>
                {user.role === "OWNER" ? (
                  <span className="text-sm text-neutral-900">{roleLabels.OWNER}</span>
                ) : (
                  <select
                    id={`role-${user.id}`}
                    className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm"
                    value={user.role}
                    disabled={loadingId === user.id}
                    onChange={(event) => {
                      const role = event.target.value as "USER" | "ADMIN";
                      void updateRole(user.id, role);
                    }}
                  >
                    {ownerAssignableRoles.map((role) => (
                      <option key={role} value={role}>
                        {roleLabels[role]}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}