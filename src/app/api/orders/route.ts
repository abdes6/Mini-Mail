import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createOrderFromCart, listUserOrders } from "@/lib/order-service";

export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const result = await createOrderFromCart(session.userId);
  if (!result.ok) {
    return NextResponse.json({ error: result.error, productName: result.productName }, { status: 400 });
  }

  return NextResponse.json({ order: result.data.order }, { status: 201 });
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const orders = await listUserOrders(session.userId);
  return NextResponse.json({ orders });
}
