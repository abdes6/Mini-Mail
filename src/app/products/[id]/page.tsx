import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AddToCartButton } from "@/components/cart/AddToCartButton";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!product) notFound();

  const soldOut = product.stock <= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
        </div>
        <div>
          <p className="text-sm text-gray-500">{product.category?.name ?? "未分类"}</p>
          <h1 className="mt-1 text-2xl font-bold">{product.name}</h1>
          <p className="mt-4 text-3xl font-semibold text-indigo-600">
            {formatPrice(product.price)}
          </p>
          <p className="mt-2 text-sm text-gray-500">库存：{product.stock} 件</p>

          <div className="mt-6 border-t border-gray-200 pt-6">
            <h2 className="mb-2 text-sm font-medium">商品描述</h2>
            <p className="whitespace-pre-wrap text-sm text-gray-600">
              {product.description || "暂无描述"}
            </p>
          </div>

          <div className="mt-6">
            <AddToCartButton productId={product.id} disabled={soldOut} />
          </div>

          <Link href="/products" className="mt-4 inline-block text-sm text-indigo-600 hover:underline">
            ← 返回商品列表
          </Link>
        </div>
      </div>
    </div>
  );
}
