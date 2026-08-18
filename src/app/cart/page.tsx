import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { QuantityControl } from "@/components/cart/QuantityControl";
import { removeFromCart } from "@/actions/cart";

export default async function CartPage() {
  const session = await requireUser();
  const items = await prisma.cartItem.findMany({
    where: { userId: session.userId },
    include: { product: true },
  });

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-gray-500">购物车是空的</p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
        >
          去逛逛
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold">购物车</h1>
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 border-b border-gray-100 p-4 last:border-b-0"
          >
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.product.imageUrl}
                alt={item.product.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <Link
                href={`/products/${item.product.id}`}
                className="block truncate text-sm font-medium hover:text-indigo-600"
              >
                {item.product.name}
              </Link>
              <p className="mt-1 text-sm text-indigo-600">{formatPrice(item.product.price)}</p>
            </div>
            <QuantityControl itemId={item.id} quantity={item.quantity} max={item.product.stock} />
            <span className="w-24 text-right text-sm font-medium">
              {formatPrice(item.product.price * item.quantity)}
            </span>
            <form action={removeFromCart.bind(null, item.id)}>
              <button type="submit" className="text-sm text-red-500 hover:underline">
                删除
              </button>
            </form>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-end gap-4">
        <span className="text-sm text-gray-500">
          合计：
          <span className="text-lg font-semibold text-gray-900">{formatPrice(total)}</span>
        </span>
        <Link
          href="/checkout"
          className="rounded-md bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          去结算
        </Link>
      </div>
    </div>
  );
}
