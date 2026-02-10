import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ code: -1, message: "未登录" }, { status: 401 });
  }

  try {
    const response = await fetch(`${process.env.SECONDME_API_BASE_URL}/api/secondme/user/shades`, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch user shades");
    }

    const data = await response.json();
    return NextResponse.json({ code: 0, data: data.data });
  } catch (error) {
    console.error("Get user shades error:", error);
    return NextResponse.json({ code: -1, message: "获取兴趣标签失败" }, { status: 500 });
  }
}
