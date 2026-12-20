"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import StoreFrame from "@/components/store-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterForm({
  registrationOpen,
}: {
  registrationOpen: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!registrationOpen) return;

    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const name = formData.get("name") as string;

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error || "注册失败");
        setLoading(false);
        return;
      }

      router.push("/login");
    } catch (error) {
      console.error(error);
      setError("注册失败");
      setLoading(false);
    }
  };

  return (
    <StoreFrame session={null}>
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center p-4 lg:min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>注册</CardTitle>
            <CardDescription>
              {registrationOpen ? "创建新账户" : "当前未开放自助注册"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!registrationOpen ? (
              <div className="space-y-4 text-sm text-neutral-600">
                <p>如需账号请联系摊主或站点所有者。</p>
                <Link href="/login" className="inline-block text-neutral-900 hover:underline">
                  返回登录
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">姓名 (可选)</Label>
                  <Input id="name" name="name" type="text" placeholder="您的姓名" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">账号</Label>
                  <Input
                    id="email"
                    name="email"
                    type="text"
                    required
                    minLength={2}
                    maxLength={64}
                    autoComplete="username"
                    placeholder="邮箱或自定义 ID，不可含空格"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">密码</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    placeholder="至少6个字符"
                  />
                </div>
                {error && <div className="text-sm text-red-600">{error}</div>}
                <Button type="submit" className="h-11 min-h-11 w-full" disabled={loading}>
                  {loading ? "注册中..." : "注册"}
                </Button>
                <div className="text-center text-sm text-neutral-600">
                  已有账户?{" "}
                  <Link href="/login" className="text-neutral-900 hover:underline">
                    立即登录
                  </Link>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </StoreFrame>
  );
}