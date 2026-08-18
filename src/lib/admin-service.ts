import { prisma } from "@/lib/prisma";
import type { ProductInput } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { OrderStatus } from "@/lib/constants";

export type AdminServiceResult<T> = { ok: true; data: T } | { ok: false; error: string };

async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name) || "category";
  let slug = base;
  let i = 1;
  while (await prisma.category.findUnique({ where: { slug } })) {
    slug = `${base}-${i++}`;
  }
  return slug;
}

function productImageUrl(name: string, imageUrl: string): string {
  return imageUrl || `https://picsum.photos/seed/${encodeURIComponent(name)}/600/400`;
}

export function listProducts() {
  return prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createProduct(
  input: ProductInput
): Promise<AdminServiceResult<{ id: string }>> {
  const { name, description, price, stock, imageUrl, categoryId } = input;

  const product = await prisma.product.create({
    data: {
      name,
      description,
      price: Math.round(price * 100),
      stock,
      imageUrl: productImageUrl(name, imageUrl),
      categoryId: categoryId || null,
    },
  });

  return { ok: true, data: { id: product.id } };
}

export async function updateProduct(
  id: string,
  input: ProductInput
): Promise<AdminServiceResult<null>> {
  const { name, description, price, stock, imageUrl, categoryId } = input;

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, error: "商品不存在" };
  }

  await prisma.product.update({
    where: { id },
    data: {
      name,
      description,
      price: Math.round(price * 100),
      stock,
      imageUrl: productImageUrl(name, imageUrl),
      categoryId: categoryId || null,
    },
  });

  return { ok: true, data: null };
}

export async function deleteProduct(id: string): Promise<AdminServiceResult<null>> {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, error: "商品不存在" };
  }

  await prisma.product.delete({ where: { id } });
  return { ok: true, data: null };
}

export function listCategories() {
  return prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { name: "asc" },
  });
}

export async function createCategory(name: string): Promise<AdminServiceResult<{ id: string }>> {
  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) {
    return { ok: false, error: "该分类已存在" };
  }

  const category = await prisma.category.create({
    data: { name, slug: await uniqueSlug(name) },
  });

  return { ok: true, data: { id: category.id } };
}

export async function deleteCategory(id: string): Promise<AdminServiceResult<null>> {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, error: "分类不存在" };
  }

  await prisma.category.delete({ where: { id } });
  return { ok: true, data: null };
}

export function listOrders() {
  return prisma.order.findMany({
    include: {
      user: { select: { id: true, email: true, name: true, role: true, createdAt: true } },
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function updateOrderStatus(
  id: string,
  status: string
): Promise<AdminServiceResult<null>> {
  const valid = [
    OrderStatus.PENDING,
    OrderStatus.PAID,
    OrderStatus.SHIPPED,
    OrderStatus.COMPLETED,
    OrderStatus.CANCELLED,
  ] as string[];
  if (!valid.includes(status)) {
    return { ok: false, error: "非法状态" };
  }

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    return { ok: false, error: "订单不存在" };
  }

  await prisma.order.update({
    where: { id },
    data: {
      status,
      paidAt: status === OrderStatus.PAID ? new Date() : null,
    },
  });

  return { ok: true, data: null };
}
