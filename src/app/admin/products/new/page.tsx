import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold">新增商品</h1>
      <div className="max-w-xl rounded-lg border border-gray-200 bg-white p-6">
        <ProductForm categories={categories} />
      </div>
    </div>
  );
}
