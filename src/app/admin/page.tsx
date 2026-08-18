import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { OrderStatus } from "@/lib/constants";

export default async function AdminDashboardPage() {
  const [productCount, categoryCount, orderCount, pendingCount, revenue] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
    prisma.order.count(),
    prisma.order.count({ where: { status: OrderStatus.PENDING } }),
    prisma.order.aggregate({
      where: { status: OrderStatus.PAID },
      _sum: { total: true },
    }),
  ]);

  const stats = [
    { label: "商品数", value: productCount },
    { label: "分类数", value: categoryCount },
    { label: "订单数", value: orderCount },
    { label: "待支付订单", value: pendingCount },
  ];

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold">仪表盘</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="mt-1 text-2xl font-semibold">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-lg border border-gray-200 bg-white p-4">
        <p className="text-sm text-gray-500">已支付订单总额</p>
        <p className="mt-1 text-2xl font-semibold text-indigo-600">
          {formatPrice(revenue._sum.total ?? 0)}
        </p>
      </div>
    </div>
  );
}
