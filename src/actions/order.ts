"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  createOrderFromCart,
  payOrder as payOrderService,
  cancelOrder as cancelOrderService,
} from "@/lib/order-service";

export async function checkout(_formData: FormData): Promise<void> {
  const session = await requireUser();

  const result = await createOrderFromCart(session.userId);
  if (!result.ok) {
    if (result.code === "CART_EMPTY") {
      redirect("/cart");
    }
    throw new Error(result.error);
  }

  redirect(`/orders/${result.data.order.id}`);
}

export async function payOrder(orderId: string): Promise<void> {
  const session = await requireUser();
  await payOrderService(session.userId, orderId);

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
}

export async function cancelOrder(orderId: string): Promise<void> {
  const session = await requireUser();
  await cancelOrderService(session.userId, orderId);

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
}
