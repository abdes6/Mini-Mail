import { OrderStatus, ORDER_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const styles: Record<OrderStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-green-100 text-green-800",
  SHIPPED: "bg-blue-100 text-blue-800",
  COMPLETED: "bg-indigo-100 text-indigo-800",
  CANCELLED: "bg-gray-100 text-gray-600",
};

export function StatusBadge({ status }: { status: string }) {
  const s = status as OrderStatus;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[s] ?? styles.CANCELLED
      )}
    >
      {ORDER_STATUS_LABELS[s] ?? status}
    </span>
  );
}
