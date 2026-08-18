import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/order/StatusBadge";
import { payOrder, cancelOrder } from "@/actions/order";
import { OrderStatus } from "@/lib/constants";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireUser();

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order || order.userId !== session.userId) notFound();

  const isPending = order.status === OrderStatus.PENDING;
  const isCancelled = order.status === OrderStatus.CANCELLED;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">订单详情</h1>
        <Link href="/orders" className="text-sm text-indigo-600 hover:underline">
          ← 返回订单列表
        </Link>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">订单号：{order.id}</p>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-2 text-sm text-gray-500">下单时间：{formatDate(order.createdAt)}</p>
        {order.paidAt && (
          <p className="mt-1 text-sm text-gray-500">支付时间：{formatDate(order.paidAt)}</p>
        )}

        <div className="mt-6 border-t border-gray-100 pt-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-2 text-sm">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-xs text-gray-500">
                  {formatPrice(item.price)} × {item.quantity}
                </p>
              </div>
              <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="text-sm text-gray-500">合计</span>
          <span className="text-lg font-semibold text-indigo-600">{formatPrice(order.total)}</span>
        </div>

        {!isCancelled && (
          <div className="mt-6 flex items-center gap-3">
            {isPending && (
              <form action={payOrder.bind(null, order.id)}>
                <button
                  type="submit"
                  className="rounded-md bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  模拟支付
                </button>
              </form>
            )}
            <form action={cancelOrder.bind(null, order.id)}>
              <button
                type="submit"
                className="rounded-md border border-gray-300 px-6 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                取消订单
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
