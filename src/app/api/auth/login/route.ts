import { NextResponse } from "next/server";
import { generateState, setState } from "@/lib/auth";

export async function GET() {
  const state = generateState();
  await setState(state);

  const params = new URLSearchParams({
    client_id: process.env.SECONDME_CLIENT_ID!,
    redirect_uri: process.env.SECONDME_REDIRECT_URI!,
    response_type: "code",
    scope: "user.info user.info.shades chat act",
    state,
  });

  // 使用环境变量中的OAuth URL（已经是完整的授权端点）
  const loginUrl = `${process.env.SECONDME_OAUTH_URL!}?${params.toString()}`;

  console.log("OAuth login URL:", loginUrl);

  // 使用302重定向，确保浏览器跟随
  return NextResponse.redirect(loginUrl, 302);
}
