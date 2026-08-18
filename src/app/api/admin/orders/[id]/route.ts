import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { updateOrderStatus } from "@/lib/admin-service";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminApi();
  if (!session) {
    return NextResponse.json({ error: "未登录或无权限" }, { status: 401 });
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }

  const status = (body as { status?: unknown })?.status;
  if (typeof status !== "string") {
    return NextResponse.json({ error: "参数错误" }, { status: 400 });
  }

  const result = await updateOrderStatus(id, status);
  if (!result.ok) {
    const httpStatus = result.error === "订单不存在" ? 404 : 400;
    return NextResponse.json({ error: result.error }, { status: httpStatus });
  }

  return NextResponse.json({ ok: true });
}
