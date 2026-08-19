import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "请输入昵称").max(50, "昵称过长"),
  email: z.string().trim().email("邮箱格式不正确"),
  password: z.string().min(6, "密码至少 6 位").max(100, "密码过长"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("邮箱格式不正确"),
  password: z.string().min(1, "请输入密码"),
});

export const productSchema = z.object({
  name: z.string().trim().min(1, "请输入商品名").max(100, "商品名过长"),
  description: z.string().trim().max(2000, "描述过长"),
  price: z.coerce.number().positive("价格必须为正数").max(99999999, "价格过大"),
  stock: z.coerce.number().int("库存必须为整数").min(0, "库存不能为负").max(999999, "库存过大"),
  imageUrl: z
    .string()
    .trim()
    .refine((v) => v === "" || /^(\/|https?:\/\/)/.test(v), "图片 URL 格式不正确"),
  categoryId: z.string().optional().nullable(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(1, "请输入分类名").max(50, "分类名过长"),
});

export const addToCartSchema = z.object({
  productId: z.string().trim().min(1, "商品 ID 不能为空"),
  quantity: z.coerce.number().int("数量必须为整数").min(1, "数量至少为 1").max(9999, "数量过大"),
});

export const updateCartQuantitySchema = z.object({
  quantity: z.coerce.number().int("数量必须为整数"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
