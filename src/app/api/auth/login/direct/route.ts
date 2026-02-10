import { NextRequest, NextResponse } from "next/server";
import { generateState, setState } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const state = generateState();
  await setState(state);

  // 获取 next 参数
  const next = request.nextUrl.searchParams.get("next");

  const params = new URLSearchParams({
    client_id: process.env.SECONDME_CLIENT_ID!,
    redirect_uri: process.env.SECONDME_REDIRECT_URI!,
    response_type: "code",
    scope: "user.info user.info.shades chat act",
    state,
  });

  // 使用环境变量中的OAuth URL（已经是完整的授权端点）
  const loginUrl = `${process.env.SECONDME_OAUTH_URL!}?${params.toString()}`;

  console.log("完整的登录 URL:", loginUrl);
  console.log("Direct OAuth login URL:", loginUrl);

  // 返回HTML页面进行客户端重定向
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>重定向到 SecondMe 登录</title>
        <meta http-equiv="refresh" content="0; url=${loginUrl}">
        <script>
          // 备用重定向方法
          window.location.href = "${loginUrl}";
        </script>
      </head>
      <body>
        <div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-family: Arial, sans-serif;">
          <div style="text-align: center;">
            <h2>正在跳转到 SecondMe 登录页面...</h2>
            <p>如果页面没有自动跳转，请 <a href="${loginUrl}">点击这里</a></p>
          </div>
        </div>
      </body>
    </html>
  `;

  const response = new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    },
  });

  // 如果有 next 参数，存入 cookie
  if (next) {
    response.cookies.set("auth_redirect", next, {
      path: "/",
      httpOnly: true,
      maxAge: 600, // 10分钟
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });
  }

  return response;
}