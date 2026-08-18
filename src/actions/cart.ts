"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { addToCartItem, updateCartItemQuantity, removeCartItem } from "@/lib/cart-service";

export type CartActionResult = {
  ok: boolean;
  message?: string;
};

export async function addToCart(
  _prev: CartActionResult,
  formData: FormData
): Promise<CartActionResult> {
  const session = await requireUser();

  const productId = formData.get("productId");
  if (typeof productId !== "string" || !productId) {
    return { ok: false, message: "参数错误" };
  }

  const result = await addToCartItem(session.userId, productId, 1);
  if (!result.ok) {
    return { ok: false, message: result.error };
  }

  revalidatePath("/cart");
  return { ok: true, message: "已加入购物车" };
}

export async function updateQuantity(cartItemId: string, quantity: number): Promise<void> {
  const session = await requireUser();
  await updateCartItemQuantity(session.userId, cartItemId, quantity);
  revalidatePath("/cart");
}

export async function removeFromCart(cartItemId: string): Promise<void> {
  const session = await requireUser();
  await removeCartItem(session.userId, cartItemId);
  revalidatePath("/cart");
}
