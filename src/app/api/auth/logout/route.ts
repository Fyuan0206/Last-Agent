import { NextRequest, NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  await clearSession();
  return NextResponse.json({ code: 0, message: "已退出登录" });
}

export async function GET(request: NextRequest) {
  await clearSession();
  return NextResponse.redirect(new URL("/", request.url));
}
