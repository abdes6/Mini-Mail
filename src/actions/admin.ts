"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { productSchema, categorySchema } from "@/lib/validation";
import {
  createProduct as createProductService,
  updateProduct as updateProductService,
  deleteProduct as deleteProductService,
  createCategory as createCategoryService,
  deleteCategory as deleteCategoryService,
  updateOrderStatus as updateOrderStatusService,
} from "@/lib/admin-service";

export type AdminFormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

function productData(formData: FormData) {
  return productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    imageUrl: formData.get("imageUrl"),
    categoryId: formData.get("categoryId") || null,
  });
}

export async function createProduct(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();

  const parsed = productData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const result = await createProductService(parsed.data);
  if (!result.ok) {
    return { error: result.error };
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin/products");
}

export async function updateProduct(
  productId: string,
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();

  const parsed = productData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const result = await updateProductService(productId, parsed.data);
  if (!result.ok) {
    return { error: result.error };
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin/products");
}

export async function deleteProduct(productId: string): Promise<void> {
  await requireAdmin();
  await deleteProductService(productId);
  revalidatePath("/admin/products");
  revalidatePath("/products");
}

export async function createCategory(
  _prev: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  await requireAdmin();

  const parsed = categorySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const result = await createCategoryService(parsed.data.name);
  if (!result.ok) {
    return { error: result.error };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/products");
  redirect("/admin/categories");
}

export async function deleteCategory(categoryId: string): Promise<void> {
  await requireAdmin();
  await deleteCategoryService(categoryId);
  revalidatePath("/admin/categories");
}

export async function updateOrderStatus(orderId: string, status: string): Promise<void> {
  await requireAdmin();
  await updateOrderStatusService(orderId, status);
  revalidatePath("/admin/orders");
}
