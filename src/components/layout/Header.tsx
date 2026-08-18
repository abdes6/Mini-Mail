import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logout } from "@/actions/auth";

export async function Header() {
  const session = await getSession();
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, take: 8 });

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
        <div className="flex h-16 items-center gap-4">
          <Link href="/" className="shrink-0 text-xl font-bold text-indigo-600">
            Mini Mall
          </Link>

          <form action="/products" method="get" className="mx-auto w-full max-w-md">
            <input
              name="q"
              type="search"
              placeholder="搜索商品..."
              className="w-full rounded-full border border-gray-300 px-4 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </form>

          <nav className="flex shrink-0 items-center gap-4 text-sm">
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

        <nav className="flex h-10 items-center gap-5 overflow-x-auto text-sm text-gray-600">
          <Link href="/products" className="shrink-0 hover:text-indigo-600">
            全部商品
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${encodeURIComponent(c.slug)}`}
              className="shrink-0 hover:text-indigo-600"
            >
              {c.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
