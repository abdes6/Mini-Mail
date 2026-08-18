"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export type CartActionResult = {
  ok: boolean;
  message?: string;
};

const initialCartState: CartActionResult = { ok: false };

export async function addToCart(
  prev: CartActionResult,
  formData: FormData
): Promise<CartActionResult> {
  const session = await requireUser();

  const productId = formData.get("productId");
  if (typeof productId !== "string" || !productId) {
    return { ok: false, message: "参数错误" };
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return { ok: false, message: "商品不存在" };
  if (product.stock <= 0) return { ok: false, message: "商品已售罄" };

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId: session.userId, productId } },
  });

  const newQuantity = (existing?.quantity ?? 0) + 1;
  if (newQuantity > product.stock) {
    return { ok: false, message: "库存不足" };
  }

  await prisma.cartItem.upsert({
    where: { userId_productId: { userId: session.userId, productId } },
    create: { userId: session.userId, productId, quantity: 1 },
    update: { quantity: { increment: 1 } },
  });

  revalidatePath("/cart");
  return { ok: true, message: "已加入购物车" };
}

export async function updateQuantity(cartItemId: string, quantity: number): Promise<void> {
  const session = await requireUser();

  const item = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: { product: true },
  });
  if (!item || item.userId !== session.userId) return;

  const clamped = Math.min(Math.max(1, quantity), item.product.stock);
  await prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity: clamped },
  });

  revalidatePath("/cart");
}

export async function removeFromCart(cartItemId: string): Promise<void> {
  const session = await requireUser();

  const item = await prisma.cartItem.findUnique({ where: { id: cartItemId } });
  if (!item || item.userId !== session.userId) return;

  await prisma.cartItem.delete({ where: { id: cartItemId } });
  revalidatePath("/cart");
}

export { initialCartState };
