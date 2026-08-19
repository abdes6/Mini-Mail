import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logout } from "@/actions/auth";

export async function Header() {
  const session = await getSession();

  let cartCount = 0;
  if (session) {
    const agg = await prisma.cartItem.aggregate({
      where: { userId: session.userId },
      _sum: { quantity: true },
    });
    cartCount = agg._sum.quantity ?? 0;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4">
        <nav className="flex h-14 items-center justify-end gap-4 text-sm">
          <Link href="/" className="text-gray-700 hover:text-indigo-600">
            首页
          </Link>
          {session ? (
            <>
              <Link href="/cart" className="text-gray-700 hover:text-indigo-600">
                购物车{cartCount > 0 ? ` (${cartCount})` : ""}
              </Link>
              <Link href="/orders" className="text-gray-700 hover:text-indigo-600">
                我的订单
              </Link>
              {session.role === "ADMIN" && (
                <Link href="/admin" className="text-gray-700 hover:text-indigo-600">
                  后台管理
                </Link>
              )}
              <form action={logout}>
                <button type="submit" className="text-gray-500 hover:text-indigo-600">
                  退出
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-gray-700 hover:text-indigo-600">
                登录
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
              >
                注册
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
