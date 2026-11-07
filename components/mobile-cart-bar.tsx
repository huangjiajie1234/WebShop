"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export default function MobileCartBar() {
  const { count, total } = useCart();
  const formattedTotal = `¥${(total / 100).toFixed(2)}`;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 backdrop-blur md:hidden">
      <Link
        href="/cart"
        className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3"
      >
        <div className="min-w-0">
          <div className="text-xs text-neutral-500">购物车</div>
          <div className="truncate text-base font-medium tabular-nums text-neutral-900">
            {count} 件 · {formattedTotal}
          </div>
        </div>
        <span className="inline-flex h-11 shrink-0 items-center rounded-full bg-neutral-900 px-5 text-sm text-white">
          查看
        </span>
      </Link>
    </div>
  );
}
