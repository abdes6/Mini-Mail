"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productSchema, categorySchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { OrderStatus } from "@/lib/constants";

export type AdminFormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name) || "category";
  let slug = base;
  let i = 1;
  while (await prisma.category.findUnique({ where: { slug } })) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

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

  const { name, description, price, stock, imageUrl, categoryId } = parsed.data;

  await prisma.product.create({
    data: {
      name,
      description,
      price: Math.round(price * 100),
      stock,
      imageUrl: imageUrl || `https://picsum.photos/seed/${encodeURIComponent(name)}/600/400`,
      categoryId: categoryId || null,
    },
  });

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

  const { name, description, price, stock, imageUrl, categoryId } = parsed.data;

  await prisma.product.update({
    where: { id: productId },
    data: {
      name,
      description,
      price: Math.round(price * 100),
      stock,
      imageUrl: imageUrl || `https://picsum.photos/seed/${encodeURIComponent(name)}/600/400`,
      categoryId: categoryId || null,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin/products");
}

export async function deleteProduct(productId: string): Promise<void> {
  await requireAdmin();
  await prisma.product.delete({ where: { id: productId } });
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

  const name = parsed.data.name;
  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) {
    return { error: "该分类已存在" };
  }

  await prisma.category.create({
    data: { name, slug: await uniqueSlug(name) },
  });

  revalidatePath("/admin/categories");
  revalidatePath("/products");
  redirect("/admin/categories");
}

export async function deleteCategory(categoryId: string): Promise<void> {
  await requireAdmin();
  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categories");
}

export async function updateOrderStatus(orderId: string, status: string): Promise<void> {
  await requireAdmin();

  const valid = [OrderStatus.PENDING, OrderStatus.PAID, OrderStatus.CANCELLED] as string[];
  if (!valid.includes(status)) return;

  await prisma.order.update({
    where: { id: orderId },
    data: {
      status,
      ...(status === OrderStatus.PAID ? { paidAt: new Date() } : {}),
    },
  });

  revalidatePath("/admin/orders");
}
