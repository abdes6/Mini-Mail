import Link from "next/link";
import { formatPrice } from "@/lib/utils";

export type ProductCardData = {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  stock: number;
  category?: { name: string } | null;
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const soldOut = product.stock <= 0;

  return (
    <Link
      href={`/products/${product.id}`}
      className="group block overflow-hidden rounded-lg border border-gray-200 bg-white transition-shadow hover:shadow-md"
    >
      <div className="aspect-square overflow-hidden bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="p-3">
        <h3 className="truncate text-sm font-medium text-gray-900">{product.name}</h3>
        <p className="mt-1 text-xs text-gray-500">{product.category?.name ?? "未分类"}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-base font-semibold text-indigo-600">
            {formatPrice(product.price)}
          </span>
          <span className={soldOut ? "text-xs text-red-500" : "text-xs text-gray-400"}>
            {soldOut ? "已售罄" : `库存 ${product.stock}`}
          </span>
        </div>
      </div>
    </Link>
  );
}
