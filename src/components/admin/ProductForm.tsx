"use client";

import { useActionState } from "react";
import { createProduct, updateProduct } from "@/actions/admin";
import type { AdminFormState } from "@/actions/admin";
import { Input, Textarea, Select, Label } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/SubmitButton";

type Category = { id: string; name: string };

type ProductForForm = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  categoryId: string | null;
};

export function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: ProductForForm;
}) {
  const isEdit = !!product;
  const action = isEdit ? updateProduct.bind(null, product!.id) : createProduct;
  const [state, formAction] = useActionState<AdminFormState, FormData>(action, {});

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="name">商品名</Label>
        <Input id="name" name="name" required defaultValue={product?.name} placeholder="商品名称" />
        {state.fieldErrors?.name && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.name[0]}</p>
        )}
      </div>

      <div>
        <Label htmlFor="description">描述</Label>
        <Textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={product?.description}
          placeholder="商品描述"
        />
        {state.fieldErrors?.description && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.description[0]}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="price">价格（元）</Label>
          <Input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0.01"
            required
            defaultValue={product ? product.price / 100 : ""}
            placeholder="0.00"
          />
          {state.fieldErrors?.price && (
            <p className="mt-1 text-sm text-red-600">{state.fieldErrors.price[0]}</p>
          )}
        </div>
        <div>
          <Label htmlFor="stock">库存</Label>
          <Input
            id="stock"
            name="stock"
            type="number"
            min="0"
            required
            defaultValue={product?.stock ?? 0}
          />
          {state.fieldErrors?.stock && (
            <p className="mt-1 text-sm text-red-600">{state.fieldErrors.stock[0]}</p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="categoryId">分类</Label>
        <Select id="categoryId" name="categoryId" defaultValue={product?.categoryId ?? ""}>
          <option value="">未分类</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="imageUrl">图片 URL（留空自动生成占位图）</Label>
        <Input
          id="imageUrl"
          name="imageUrl"
          defaultValue={product?.imageUrl}
          placeholder="https://..."
        />
        {state.fieldErrors?.imageUrl && (
          <p className="mt-1 text-sm text-red-600">{state.fieldErrors.imageUrl[0]}</p>
        )}
      </div>

      <SubmitButton className="w-full">{isEdit ? "保存修改" : "创建商品"}</SubmitButton>
    </form>
  );
}
