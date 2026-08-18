"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { OrderStatus } from "@/lib/constants";

export async function checkout(_formData: FormData): Promise<void> {
  const session = await requireUser();

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: session.userId },
    include: { product: true },
  });

  if (cartItems.length === 0) {
    redirect("/cart");
  }

  for (const item of cartItems) {
    if (item.product.stock < item.quantity) {
      throw new Error(`「${item.product.name}」库存不足，请返回购物车调整`);
    }
  }

  const total = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        userId: session.userId,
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

    await tx.cartItem.deleteMany({ where: { userId: session.userId } });

    return created;
  });

  redirect(`/orders/${order.id}`);
}

export async function payOrder(orderId: string): Promise<void> {
  const session = await requireUser();

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== session.userId) return;
  if (order.status !== OrderStatus.PENDING) return;

  await prisma.order.update({
    where: { id: orderId },
    data: { status: OrderStatus.PAID, paidAt: new Date() },
  });

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
}

export async function cancelOrder(orderId: string): Promise<void> {
  const session = await requireUser();

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order || order.userId !== session.userId) return;
  if (order.status !== OrderStatus.PENDING) return;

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

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
}
