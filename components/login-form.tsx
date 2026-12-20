"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import StoreFrame from "@/components/store-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginForm({
  registrationOpen,
}: {
  registrationOpen: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    const form = e.currentTarget;
    const formData = new FormData(form);
    const accountId = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!accountId) {
      setError("请输入账号");
      setLoading(false);
      return;
    }

    try {
      const result = await signIn("credentials", {
        email: accountId,
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setError("账号或密码错误");
        setLoading(false);
        return;
      }

      // 整页跳转，避免重复登录时会话还停留在旧登录页状态
      window.location.assign("/");
    } catch (error) {
      console.error(error);
      setError("登录失败");
      setLoading(false);
    }
  };

  return (
    <StoreFrame session={null}>
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center p-4 lg:min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>登录</CardTitle>
            <CardDescription>登录您的账户以继续</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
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
                  placeholder="邮箱或自定义 ID"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">密码</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                />
              </div>
              {error && <div className="text-sm text-red-600">{error}</div>}
              <Button type="submit" className="h-11 min-h-11 w-full" disabled={loading}>
                {loading ? "登录中..." : "登录"}
              </Button>
              {registrationOpen && (
                <div className="text-center text-sm text-neutral-600">
                  还没有账户?{" "}
                  <Link href="/register" className="text-neutral-900 hover:underline">
                    立即注册
                  </Link>
                </div>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </StoreFrame>
  );
}