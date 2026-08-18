import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { checkout } from "@/actions/order";
import { SubmitButton } from "@/components/ui/SubmitButton";

export default async function CheckoutPage() {
  const session = await requireUser();
  const items = await prisma.cartItem.findMany({
    where: { userId: session.userId },
    include: { product: true },
  });

  if (items.length === 0) redirect("/cart");

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-xl font-semibold">确认订单</h1>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-100 px-4 py-3 text-sm font-medium text-gray-700">
          商品清单
        </div>
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between border-b border-gray-100 px-4 py-3 text-sm last:border-b-0"
          >
            <div className="flex items-center gap-3">
              <span className="truncate">{item.product.name}</span>
              <span className="text-gray-500">× {item.quantity}</span>
            </div>
            <span>{formatPrice(item.product.price * item.quantity)}</span>
          </div>
        ))}
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <span className="text-gray-500">应付总额</span>
          <span className="text-lg font-semibold text-indigo-600">{formatPrice(total)}</span>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-4">
        <Link href="/cart" className="text-sm text-gray-500 hover:underline">
          返回购物车
        </Link>
        <form action={checkout}>
          <SubmitButton>提交订单</SubmitButton>
        </form>
      </div>
    </div>
  );
}
