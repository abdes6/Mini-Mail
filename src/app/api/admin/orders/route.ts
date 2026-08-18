import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { listOrders } from "@/lib/admin-service";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "未登录或无权限" }, { status: 401 });
  }

  const orders = await listOrders();
  return NextResponse.json({ orders });
}
