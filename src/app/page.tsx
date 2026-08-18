import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/product/ProductGrid";

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { category: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <section className="mb-10 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-12 text-white">
        <h1 className="text-3xl font-bold">Mini Mall</h1>
        <p className="mt-2 text-indigo-100">
          微型电商演示项目 — 商品浏览、购物车、下单、模拟支付、后台管理
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-md bg-white px-5 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
        >
          开始购物
        </Link>
      </section>

      {categories.length > 0 && (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-semibold">商品分类</h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/products?category=${encodeURIComponent(c.slug)}`}
                className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 hover:border-indigo-500 hover:text-indigo-600"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">最新商品</h2>
          <Link href="/products" className="text-sm text-indigo-600 hover:underline">
            查看全部
          </Link>
        </div>
        <ProductGrid products={products} />
      </section>
    </div>
  );
}
