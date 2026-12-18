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
import { cn } from "@/lib/utils";
import PreviewNotice from "@/components/preview-notice";

export default function Header({
  session,
  overlay = false,
}: {
  session: Session | null;
  overlay?: boolean;
}) {
  const { count, total } = useCart();
  const formattedTotal = `¥${(total / 100).toFixed(2)}`;

  return (
    <header
      className={cn(
        "z-50",
        overlay
          ? "absolute inset-x-0 top-0 lg:fixed lg:inset-auto lg:bottom-3 lg:left-3 lg:top-3"
          : "sticky top-0 lg:fixed lg:inset-auto lg:bottom-3 lg:left-3 lg:top-3"
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center justify-between gap-3 px-4 sm:px-6",
          "lg:h-full lg:w-52 lg:flex-col lg:rounded-2xl lg:bg-paper lg:px-3 lg:py-4 lg:shadow-[0_12px_40px_rgba(26,18,22,0.12)]",
          overlay ? "bg-transparent lg:bg-paper" : "bg-paper/90 backdrop-blur lg:bg-paper lg:backdrop-blur-none"
        )}
      >
        <Link href="/" className="flex h-12 shrink-0 items-center lg:h-auto lg:w-full">
          <img
            src="/answer-logo.png"
            alt="Answer"
            width={1600}
            height={637}
            className="h-12 w-auto lg:h-auto lg:w-full"
          />
        </Link>

        <nav className="hidden flex-1 flex-col items-center justify-center gap-6 lg:flex">
          <Link
            href="/#shop"
            className="text-[11px] tracking-[0.28em] text-neutral-700 [writing-mode:vertical-rl]"
          >
            选购
          </Link>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 lg:flex-col lg:gap-2">
          <Link
            href="/cart"
            aria-label={`购物车 ${count} 件，合计 ${formattedTotal}`}
            className="relative inline-flex h-11 w-11 items-center justify-center text-neutral-900 hover:bg-neutral-100 lg:w-full"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] text-paper">
              {count}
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
              <Button variant="outline" className="h-11 px-4 lg:w-[4.5rem] lg:px-0">
                登录
              </Button>
            </Link>
          )}
        </div>
      </div>
      <PreviewNotice className="border-b border-neutral-200 lg:hidden" />
    </header>
  );
}
