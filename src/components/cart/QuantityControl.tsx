import { updateQuantity } from "@/actions/cart";

const btnClass =
  "flex h-7 w-7 items-center justify-center rounded border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40";

export function QuantityControl({
  itemId,
  quantity,
  max,
}: {
  itemId: string;
  quantity: number;
  max: number;
}) {
  return (
    <div className="flex items-center gap-2">
      <form action={updateQuantity.bind(null, itemId, quantity - 1)}>
        <button type="submit" className={btnClass} disabled={quantity <= 1} aria-label="减少数量">
          −
        </button>
      </form>
      <span className="w-8 text-center text-sm">{quantity}</span>
      <form action={updateQuantity.bind(null, itemId, quantity + 1)}>
        <button type="submit" className={btnClass} disabled={quantity >= max} aria-label="增加数量">
          +
        </button>
      </form>
    </div>
  );
}
