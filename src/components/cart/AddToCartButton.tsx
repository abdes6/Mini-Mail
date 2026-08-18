"use client";

import { useActionState } from "react";
import { addToCart, initialCartState } from "@/actions/cart";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function AddToCartButton({ productId, disabled }: { productId: string; disabled?: boolean }) {
  const [state, formAction] = useActionState(addToCart, initialCartState);

  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="productId" value={productId} />
        <SubmitButton disabled={disabled} className="w-full">
          加入购物车
        </SubmitButton>
      </form>
      {state.message && (
        <p className={state.ok ? "mt-2 text-sm text-green-600" : "mt-2 text-sm text-red-600"}>
          {state.message}
        </p>
      )}
    </div>
  );
}
