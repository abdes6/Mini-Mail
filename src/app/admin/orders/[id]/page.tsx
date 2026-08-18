import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate, cn } from "@/lib/utils";
import { StatusBadge } from "@/components/order/StatusBadge";
import { updateOrderStatus } from "@/actions/admin";
import { OrderStatus } from "@/lib/constants";

const statuses = [
  OrderStatus.PENDING,
  OrderStatus.PAID,
  OrderStatus.SHIPPED,
  OrderStatus.COMPLETED,
  OrderStatus.CANCELLED,
] as const;
const labels: Record<(typeof statuses)[number], string> = {
  PENDING: "待支付",
  PAID: "已支付",
  SHIPPED: "已发货",
  COMPLETED: "已完成",
  CANCELLED: "已取消",
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { user: true, items: true },
  });

  if (!order) notFound();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">订单详情</h1>
        <Link href="/admin/orders" className="text-sm text-indigo-600 hover:underline">
          ← 返回订单列表
        </Link>
      </div>

      <div className="max-w-3xl rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">订单号：{order.id}</p>
          <StatusBadge status={order.status} />
        </div>
        <p className="mt-2 text-sm text-gray-500">
          用户：{order.user.name} ({order.user.email})
        </p>
        <p className="mt-1 text-sm text-gray-500">下单时间：{formatDate(order.createdAt)}</p>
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

        <div className="mt-6 border-t border-gray-100 pt-4">
          <p className="mb-3 text-sm font-medium text-gray-700">修改订单状态</p>
          <div className="flex gap-3">
            {statuses.map((s) => (
              <form key={s} action={updateOrderStatus.bind(null, order.id, s)}>
                <button
                  type="submit"
                  disabled={order.status === s}
                  className={cn(
                    "rounded-md border px-4 py-2 text-sm",
                    order.status === s
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  )}
                >
                  {labels[s]}
                </button>
              </form>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
