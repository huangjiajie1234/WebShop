"use client";

import { Session } from "next-auth";
import Link from "next/link";
import { ShoppingCart, User, LogOut, Settings } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Header({ session }: { session: Session | null }) {
  const { count, total } = useCart();
  const formattedTotal = `¥${(total / 100).toFixed(2)}`;

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="text-lg tracking-[0.22em] text-neutral-900">
          臻选
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/cart"
            aria-label={`购物车 ${count} 件，合计 ${formattedTotal}`}
            className="inline-flex h-11 items-center gap-2 rounded-full px-2 text-neutral-800 hover:bg-neutral-100 sm:px-3"
          >
            <span className="relative">
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-900 px-1 text-[10px] text-white md:hidden">
                {count}
              </span>
            </span>
            <span className="hidden text-sm tabular-nums md:inline">
              {count} · {formattedTotal}
            </span>
          </Link>

          {session?.user ? (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" className="h-11 w-11" />}>
                <User className="h-5 w-5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <div className="max-w-56 truncate px-2 py-1.5 text-sm text-neutral-600">
                  {session.user.email}
                </div>
                <DropdownMenuSeparator />
                {session.user.role === "OWNER" && (
                  <>
                    <Link href="/admin">
                      <DropdownMenuItem>
                        <Settings className="mr-2 h-4 w-4" />
                        管理后台
                      </DropdownMenuItem>
                    </Link>
                    <DropdownMenuSeparator />
                  </>
                )}
                <form action="/api/auth/signout" method="post">
                  <DropdownMenuItem
                    render={<button type="submit" className="w-full" />}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    退出登录
                  </DropdownMenuItem>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button variant="outline" className="h-11 px-4">
                登录
              </Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
