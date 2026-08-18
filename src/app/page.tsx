import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/product/ProductGrid";
import { cn } from "@/lib/utils";
import { buildProductWhere, PRODUCTS_PAGE_SIZE } from "@/lib/product-query";

type SearchParams = Promise<{ q?: string; category?: string; page?: string }>;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const { q, category, page } = await searchParams;
  const pageNum = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);

  const where = buildProductWhere(q ?? "", category ?? "");

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { createdAt: "desc" },
      skip: (pageNum - 1) * PRODUCTS_PAGE_SIZE,
      take: PRODUCTS_PAGE_SIZE,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE));

  function pageHref(p: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/?${s}` : "/";
  }

  function categoryHref(slug?: string) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (slug) params.set("category", slug);
    const s = params.toString();
    return s ? `/?${s}` : "/";
  }

  const title = q
    ? `搜索「${q}」`
    : category
      ? `分类：${categories.find((c) => c.slug === category)?.name ?? category}`
      : "全部商品";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Mini Mall</h1>
        <p className="mt-1 text-sm text-gray-500">发现好物，畅享购物</p>
      </div>

      {/* 搜索框 */}
      <form action="/" method="get" className="mx-auto mb-8 max-w-xl">
        {category && <input type="hidden" name="category" value={category} />}
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="搜索商品..."
          className="w-full rounded-full border border-gray-300 px-5 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </form>

      {/* 分类标签 */}
      <div className="mb-6 flex flex-wrap justify-center gap-2">
        <Link
          href={categoryHref()}
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm",
            !category
              ? "border-indigo-600 bg-indigo-600 text-white"
              : "border-gray-200 bg-white text-gray-700 hover:border-indigo-500"
          )}
        >
          全部
        </Link>
        {categories.map((c) => {
          const active = category === c.slug;
          return (
            <Link
              key={c.id}
              href={categoryHref(c.slug)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm",
                active
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-indigo-500"
              )}
            >
              {c.name}
            </Link>
          );
        })}
      </div>

      {/* 结果标题 */}
      <p className="mb-4 text-sm text-gray-500">
        {title} · 共 {total} 件
      </p>

      {/* 商品网格 */}
      <ProductGrid products={products} />

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={pageHref(p)}
              className={cn(
                "rounded-md border px-3 py-1.5 text-sm",
                p === pageNum
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-indigo-500"
              )}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
