import { prisma } from "@/lib/prisma";

export type CartErrorCode = "PRODUCT_NOT_FOUND" | "INSUFFICIENT_STOCK" | "ITEM_NOT_FOUND";

export type CartServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: CartErrorCode; error: string };

export async function addToCartItem(
  userId: string,
  productId: string,
  quantity: number
): Promise<CartServiceResult<{ item: Awaited<ReturnType<typeof findCartItem>> }>> {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    return { ok: false, code: "PRODUCT_NOT_FOUND", error: "商品不存在" };
  }
  if (product.stock <= 0) {
    return { ok: false, code: "INSUFFICIENT_STOCK", error: "商品已售罄" };
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  const newQuantity = (existing?.quantity ?? 0) + quantity;
  if (newQuantity > product.stock) {
    return { ok: false, code: "INSUFFICIENT_STOCK", error: "库存不足" };
  }

  await prisma.cartItem.upsert({
    where: { userId_productId: { userId, productId } },
    create: { userId, productId, quantity },
    update: { quantity: { increment: quantity } },
  });

  const item = await findCartItem(userId, productId);
  return { ok: true, data: { item } };
}

export async function updateCartItemQuantity(
  userId: string,
  cartItemId: string,
  quantity: number
): Promise<CartServiceResult<{ item: { id: string; userId: string; productId: string; quantity: number } }>> {
  const existing = await prisma.cartItem.findUnique({
    where: { id: cartItemId },
    include: { product: true },
  });
  if (!existing || existing.userId !== userId) {
    return { ok: false, code: "ITEM_NOT_FOUND", error: "购物车项不存在" };
  }

  const clamped = Math.min(Math.max(1, quantity), Math.max(1, existing.product.stock));
  const updated = await prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity: clamped },
  });

  return { ok: true, data: { item: updated } };
}

export async function removeCartItem(
  userId: string,
  cartItemId: string
): Promise<CartServiceResult<null>> {
  const existing = await prisma.cartItem.findUnique({ where: { id: cartItemId } });
  if (!existing || existing.userId !== userId) {
    return { ok: false, code: "ITEM_NOT_FOUND", error: "购物车项不存在" };
  }

  await prisma.cartItem.delete({ where: { id: cartItemId } });
  return { ok: true, data: null };
}

async function findCartItem(userId: string, productId: string) {
  return prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
    include: { product: true },
  });
}
