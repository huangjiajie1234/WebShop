"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function AdminSiteSettings({
  registrationOpen,
}: {
  registrationOpen: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(registrationOpen);
  const [saving, setSaving] = useState(false);

  const save = async (next: boolean) => {
    setSaving(true);
    setOpen(next);
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationOpen: next }),
      });
      if (!response.ok) {
        setOpen(registrationOpen);
        alert("保存失败");
        return;
      }
      router.refresh();
    } catch (error) {
      console.error(error);
      setOpen(registrationOpen);
      alert("保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-medium text-neutral-900">开放注册</div>
          <p className="text-sm text-neutral-600">关闭后新用户无法自助注册，已有账号可正常登录。</p>
        </div>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className="rounded"
            checked={open}
            disabled={saving}
            onChange={(event) => {
              void save(event.target.checked);
            }}
          />
          <Label className="cursor-pointer">{open ? "已开放" : "已关闭"}</Label>
        </label>
      </CardContent>
    </Card>
  );
}