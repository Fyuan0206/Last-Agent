import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { createAgentFromSecondMeUser } from "@/lib/secondme-integration";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ code: -1, message: "未登录" }, { status: 401 });
  }

  try {
    const { name } = await request.json();

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ code: -1, message: "代理名称不能为空" }, { status: 400 });
    }

    // Check if user already has an agent
    const user = await prisma.user.findUnique({
      where: { secondmeUserId: session.userId },
      include: { agent: true },
    });

    if (!user) {
      return NextResponse.json({ code: -1, message: "用户不存在" }, { status: 404 });
    }

    if (user.agent) {
      return NextResponse.json({ code: -1, message: "你已经创建了 AI 代理" }, { status: 400 });
    }

    // 使用 SecondMe 集成创建代理
    const agent = await createAgentFromSecondMeUser(
      session.userId,
      session.accessToken,
      name.trim()
    );

    return NextResponse.json({ code: 0, data: agent });
  } catch (error) {
    console.error("Create agent error:", error);
    return NextResponse.json({ code: -1, message: "创建代理失败" }, { status: 500 });
  }
}
