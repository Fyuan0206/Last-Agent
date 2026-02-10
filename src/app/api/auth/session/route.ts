import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({
      code: -1,
      message: "未登录",
      data: null
    });
  }

  return NextResponse.json({
    code: 0,
    message: "已登录",
    data: session
  });
}