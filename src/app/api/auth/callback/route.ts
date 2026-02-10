import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { verifyState, setSession } from "@/lib/auth";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  if (!code) {
    return NextResponse.redirect(new URL("/?error=no_code", request.url));
  }

  // Verify state (with relaxed validation for WebView environments)
  const isValidState = await verifyState(state || "");
  if (!isValidState) {
    console.warn("OAuth state 验证失败，可能是跨 WebView 场景");
  }

  try {
    // Exchange code for tokens
    const tokenResponse = await fetch(`${process.env.SECONDME_BASE_URL}/api/oauth/token/code`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: process.env.SECONDME_CLIENT_ID!,
        client_secret: process.env.SECONDME_CLIENT_SECRET!,
        redirect_uri: process.env.SECONDME_REDIRECT_URI!,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error("Token exchange failed:", errorText);
      throw new Error(`Failed to exchange code for tokens: ${tokenResponse.status} ${tokenResponse.statusText}`);
    }

    const tokenResponseData = await tokenResponse.json();
    const tokenData = tokenResponseData.data;

    if (!tokenData?.accessToken) {
      throw new Error("OAuth2 换取 token 失败：响应中无 accessToken");
    }

    // Get user info
    const userResponse = await fetch(`${process.env.SECONDME_API_BASE_URL}/api/secondme/user/info`, {
      headers: {
        Authorization: `Bearer ${tokenData.accessToken}`,
      },
    });

    if (!userResponse.ok) {
      const errorText = await userResponse.text();
      console.error("User info request failed:", errorText);
      throw new Error(`Failed to get user info: ${userResponse.status} ${userResponse.statusText}`);
    }

    const userResponseData = await userResponse.json();
    console.log("User info response:", userResponseData);
    const user = userResponseData.data;

    if (!user?.userId) {
      console.error("Invalid user data:", user);
      throw new Error("Failed to get user info: no user id");
    }

    // Store or update user in database
    const tokenExpiresAt = new Date(Date.now() + (tokenData.expiresIn || 7200) * 1000);

    const dbUser = await prisma.user.upsert({
      where: { secondmeUserId: user.userId },
      update: {
        accessToken: tokenData.accessToken,
        refreshToken: tokenData.refreshToken,
        tokenExpiresAt,
      },
      create: {
        secondmeUserId: user.userId,
        accessToken: tokenData.accessToken,
        refreshToken: tokenData.refreshToken,
        tokenExpiresAt,
      },
    });

    // Set session cookies
    await setSession(
      {
        access_token: tokenData.accessToken,
        refresh_token: tokenData.refreshToken,
        expires_in: tokenData.expiresIn || 7200,
      },
      {
        id: user.userId,
        nickname: user.nickname,
        avatar: user.avatar,
      }
    );

    // 获取重定向地址，默认为首页
    const redirectUrl = request.cookies.get("auth_redirect")?.value || "/";

    // Redirect to success page
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>登录成功</title>
          <meta http-equiv="refresh" content="2; url=${redirectUrl}">
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              margin: 0;
              background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            }
            .success-container {
              text-align: center;
              background: white;
              padding: 4rem;
              border-radius: 16px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.1);
              max-width: 400px;
              width: 90%;
            }
            .success-icon {
              font-size: 4rem;
              margin-bottom: 1.5rem;
            }
            h1 {
              color: #333;
              margin-bottom: 1rem;
              font-size: 1.8rem;
            }
            p {
              color: #666;
              margin-bottom: 2rem;
              font-size: 1rem;
            }
            .loading {
              display: inline-block;
              width: 20px;
              height: 20px;
              border: 3px solid rgba(59, 130, 246, 0.3);
              border-radius: 50%;
              border-top-color: #3b82f6;
              animation: spin 1s ease-in-out infinite;
            }
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          </style>
        </head>
        <body>
          <div class="success-container">
            <div class="success-icon">✅</div>
            <h1>登录成功！</h1>
            <p>欢迎回来，正在为您准备游戏环境...</p>
            <div class="loading"></div>
            <p style="margin-top: 1rem; font-size: 0.9rem; color: #999;">2秒后自动跳转</p>
          </div>
        </body>
      </html>
    `;

    const response = new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });

    // 清除重定向 cookie
    if (request.cookies.get("auth_redirect")) {
      response.cookies.delete("auth_redirect");
    }

    return response;
  } catch (error) {
    console.error("OAuth callback error:", error);
    return NextResponse.redirect(new URL("/?error=oauth_failed", request.url));
  }
}
