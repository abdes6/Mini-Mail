import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Pagination } from "@/components/ui/Pagination";
import { cn, parsePage } from "@/lib/utils";
import { buildProductWhere, PRODUCTS_PAGE_SIZE } from "@/lib/product-query";

type SearchParams = Promise<{ q?: string; category?: string; page?: string }>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const { q, category, page } = await searchParams;

  const where = buildProductWhere(q ?? "", category ?? "");

  const pageNum = parsePage(page);
  const [total, categories] = await Promise.all([
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PRODUCTS_PAGE_SIZE));
  const currentPage = Math.min(pageNum, totalPages);

  const products = await prisma.product.findMany({
    where,
    include: { category: true },
    orderBy: { createdAt: "desc" },
    skip: (currentPage - 1) * PRODUCTS_PAGE_SIZE,
    take: PRODUCTS_PAGE_SIZE,
  });

  const title = q
    ? `搜索「${q}」`
    : category
      ? `分类：${categories.find((c) => c.slug === category)?.name ?? category}`
      : "全部商品";

  function pageHref(p: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return s ? `/products?${s}` : "/products";
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">{title}</h1>
        <span className="text-sm text-gray-500">共 {total} 件</span>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href={q ? `/products?q=${encodeURIComponent(q)}` : "/products"}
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
          const params = new URLSearchParams();
          if (q) params.set("q", q);
          if (!active) params.set("category", c.slug);
          const s = params.toString();
          return (
            <Link
              key={c.id}
              href={s ? `/products?${s}` : "/products"}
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

      <ProductGrid products={products} />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        pageHref={pageHref}
        className="mt-8"
      />
    </div>
  );
}
