import type { Prisma } from "@prisma/client";

export const PRODUCTS_PAGE_SIZE = 9;

export function buildProductWhere(search: string, category: string): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = {};
  if (search) {
    where.OR = [{ name: { contains: search } }, { description: { contains: search } }];
  }
  if (category) {
    where.category = { slug: category };
  }
  return where;
}
