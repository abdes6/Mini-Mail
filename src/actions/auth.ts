"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword, setSession, clearSession } from "@/lib/auth";
import { registerSchema, loginSchema } from "@/lib/validation";

export type AuthState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "该邮箱已注册" };
  }

  const hashed = await hashPassword(password);
  let user;
  try {
    user = await prisma.user.create({
      data: { name, email, password: hashed },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "该邮箱已注册" };
    }
    throw error;
  }

  await setSession(user.id, user.role);
  redirect("/");
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.password))) {
    return { error: "邮箱或密码错误" };
  }

  await setSession(user.id, user.role);
  redirect("/");
}

export async function logout() {
  await clearSession();
  redirect("/");
}
