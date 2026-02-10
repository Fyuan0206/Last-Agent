import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { setSession } from "@/lib/auth";

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { action } = await request.json();

    if (action === "create_mock_user") {
      // 创建模拟用户
      const mockUserId = `mock_user_${Date.now()}`;
      const mockAccessToken = `mock_access_token_${Math.random().toString(36).substring(2)}`;
      const mockRefreshToken = `mock_refresh_token_${Math.random().toString(36).substring(2)}`;

      // 创建或更新用户
      const user = await prisma.user.upsert({
        where: { secondmeUserId: mockUserId },
        update: {
          accessToken: mockAccessToken,
          refreshToken: mockRefreshToken,
          tokenExpiresAt: new Date(Date.now() + 3600000), // 1小时后过期
        },
        create: {
          secondmeUserId: mockUserId,
          accessToken: mockAccessToken,
          refreshToken: mockRefreshToken,
          tokenExpiresAt: new Date(Date.now() + 3600000),
        },
      });

      // 设置会话
      await setSession(
        {
          access_token: mockAccessToken,
          refresh_token: mockRefreshToken,
          expires_in: 3600,
        },
        {
          id: mockUserId,
          nickname: "测试用户",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=test",
        }
      );

      return NextResponse.json({
        code: 0,
        data: {
          userId: mockUserId,
          message: "模拟用户创建成功",
        },
      });
    }

    return NextResponse.json(
      { code: -1, message: "无效的操作" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Mock auth error:", error);
    return NextResponse.json(
      { code: -1, message: "模拟登录失败" },
      { status: 500 }
    );
  }
}