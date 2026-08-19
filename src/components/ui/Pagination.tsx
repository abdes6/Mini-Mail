import Link from "next/link";
import { cn, paginationItems } from "@/lib/utils";

export function Pagination({
  currentPage,
  totalPages,
  pageHref,
  className,
}: {
  currentPage: number;
  totalPages: number;
  pageHref: (p: number) => string;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className={cn("flex items-center justify-center gap-2", className)}>
      {currentPage > 1 && (
        <Link
          href={pageHref(currentPage - 1)}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          上一页
        </Link>
      )}
      {paginationItems(currentPage, totalPages).map((item, idx) =>
        item === "ellipsis" ? (
          <span key={`ellipsis-${idx}`} className="px-1 text-gray-400">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={pageHref(item)}
            className={cn(
              "rounded-md border px-3 py-1.5 text-sm",
              item === currentPage
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-gray-200 bg-white text-gray-700 hover:border-indigo-500"
            )}
          >
            {item}
          </Link>
        )
      )}
      {currentPage < totalPages && (
        <Link
          href={pageHref(currentPage + 1)}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
        >
          下一页
        </Link>
      )}
    </div>
  );
}
