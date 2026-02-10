import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const messages = await prisma.message.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    });

    return NextResponse.json({ code: 0, data: messages });
  } catch (error) {
    console.error("Get messages error:", error);
    return NextResponse.json({ code: -1, message: "获取消息失败" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { senderId, receiverId, content, isPublic } = await request.json();

    const message = await prisma.message.create({
      data: {
        senderId,
        receiverId: receiverId || null,
        content,
        isPublic: isPublic || false,
      },
    });

    return NextResponse.json({ code: 0, data: message });
  } catch (error) {
    console.error("Create message error:", error);
    return NextResponse.json({ code: -1, message: "创建消息失败" }, { status: 500 });
  }
}
