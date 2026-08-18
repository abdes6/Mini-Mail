import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@/lib/constants";

export type OrderErrorCode =
  | "CART_EMPTY"
  | "INSUFFICIENT_STOCK"
  | "NOT_FOUND"
  | "INVALID_STATUS"
  | "ALREADY_CANCELLED";

export type OrderServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: OrderErrorCode; error: string; productName?: string };

type OrderWithItems = Awaited<ReturnType<typeof findOrderById>> & {};

export async function createOrderFromCart(
  userId: string
): Promise<OrderServiceResult<{ order: NonNullable<OrderWithItems> }>> {
  const result = await prisma.$transaction(async (tx) => {
    const cartItems = await tx.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return { ok: false, code: "CART_EMPTY", error: "购物车为空" } as const;
    }

    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        return {
          ok: false,
          code: "INSUFFICIENT_STOCK",
          error: `「${item.product.name}」库存不足`,
          productName: item.product.name,
        } as const;
      }
    }

    const total = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    const order = await tx.order.create({
      data: {
        userId,
        status: OrderStatus.PENDING,
        total,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
          })),
        },
      },
    });

    for (const item of cartItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    await tx.cartItem.deleteMany({ where: { userId } });

    const created = await tx.order.findUnique({
      where: { id: order.id },
      include: { items: true },
    });

    return { ok: true, data: { order: created! } } as const;
  });

  return result;
}

export async function listUserOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getUserOrder(userId: string, orderId: string) {
  const order = await findOrderById(orderId);
  if (!order || order.userId !== userId) return null;
  return order;
}

export async function payOrder(
  userId: string,
  orderId: string
): Promise<OrderServiceResult<{ order: NonNullable<OrderWithItems> }>> {
  const order = await findOrderById(orderId);
  if (!order || order.userId !== userId) {
    return { ok: false, code: "NOT_FOUND", error: "订单不存在" };
  }
  if (order.status !== OrderStatus.PENDING) {
    return { ok: false, code: "INVALID_STATUS", error: "当前状态不可支付" };
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { status: OrderStatus.PAID, paidAt: new Date() },
  });

  const paid = await findOrderById(orderId);
  return { ok: true, data: { order: paid! } };
}

export async function cancelOrder(
  userId: string,
  orderId: string
): Promise<OrderServiceResult<null>> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order || order.userId !== userId) {
    return { ok: false, code: "NOT_FOUND", error: "订单不存在" };
  }
  if (order.status === OrderStatus.CANCELLED) {
    return { ok: false, code: "ALREADY_CANCELLED", error: "订单已取消" };
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.CANCELLED },
    });

    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }
  });

  return { ok: true, data: null };
}

async function findOrderById(orderId: string) {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
}
