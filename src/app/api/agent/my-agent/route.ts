import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getSession } from "@/lib/auth";

const prisma = new PrismaClient();

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ code: -1, message: "未登录" }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { secondmeUserId: session.userId },
      include: { agent: true },
    });

    if (!user) {
      return NextResponse.json({ code: -1, message: "用户不存在" }, { status: 404 });
    }

    return NextResponse.json({ code: 0, data: user.agent });
  } catch (error) {
    console.error("Get agent error:", error);
    return NextResponse.json({ code: -1, message: "获取代理失败" }, { status: 500 });
  }
}
