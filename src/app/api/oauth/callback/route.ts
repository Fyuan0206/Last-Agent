import { NextResponse } from 'next/server';

// SecondMe API基础URL
const SECONDME_BASE_URL = process.env.SECONDME_BASE_URL || 'https://app.mindos.com/gate/lab';

// 解析SecondMe JSON响应
async function parseSecondMeJsonResponse(response: Response) {
  const text = await response.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error('SecondMe 返回了非 JSON 响应');
  }

  if (!response.ok) {
    throw new Error(`SecondMe HTTP ${response.status}`);
  }

  if (typeof data?.code === 'number' && data.code !== 0) {
    throw new Error(data?.message || 'SecondMe 业务错误');
  }

  return data;
}

// 调用SecondMe API（form格式）
async function callLabForm(endpointPath: string, { payload }: { payload: any }) {
  const body = new URLSearchParams(payload).toString();
  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded'
  };

  const response = await fetch(`${SECONDME_BASE_URL}${endpointPath}`, {
    method: 'POST',
    headers,
    body
  });

  return parseSecondMeJsonResponse(response);
}

// 调用SecondMe用户信息API
async function callSecondMeUserInfo(accessToken: string) {
  const headers = {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  };

  const response = await fetch(`${SECONDME_BASE_URL}/api/secondme/user/info`, {
    method: 'GET',
    headers
  });

  return parseSecondMeJsonResponse(response);
}

// OAuth回调处理
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const error = url.searchParams.get('error');

    if (error) {
      console.error('OAuth授权失败:', error);
      return NextResponse.redirect(new URL('/cyber-login?error=authorization_failed', request.url));
    }

    if (!code) {
      console.error('缺少授权码code');
      return NextResponse.redirect(new URL('/cyber-login?error=missing_code', request.url));
    }

    // 交换code获取token
    const tokenResponse = await callLabForm('/api/oauth/token/code', {
      payload: {
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: process.env.SECONDME_REDIRECT_URI!,
        client_id: process.env.SECONDME_CLIENT_ID!,
        client_secret: process.env.SECONDME_CLIENT_SECRET!
      }
    });

    if (!tokenResponse?.data?.accessToken) {
      console.error('获取token失败:', tokenResponse);
      return NextResponse.redirect(new URL('/cyber-login?error=token_failed', request.url));
    }

    const tokenData = tokenResponse.data;
    
    // 获取用户信息
    const userInfoResponse = await callSecondMeUserInfo(tokenData.accessToken);
    const userData = userInfoResponse?.data || {};

    if (!userData?.userId) {
      console.error('获取用户信息失败:', userInfoResponse);
      return NextResponse.redirect(new URL('/cyber-login?error=user_info_failed', request.url));
    }

    // 设置cookie
    const response = NextResponse.redirect(new URL('/cyber-login?success=true', request.url));
    
    const expiresIn = Number(tokenData.expiresIn || 7200);
    response.cookies.set('niuma_oauth_at', tokenData.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: expiresIn
    });

    if (tokenData.refreshToken) {
      response.cookies.set('niuma_oauth_rt', tokenData.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 // 30天
      });
    }

    // 设置用户信息cookie
    response.cookies.set('user_id', userData.userId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 // 30天
    });

    return response;
  } catch (error) {
    console.error('OAuth回调处理失败:', error);
    return NextResponse.redirect(new URL('/cyber-login?error=callback_failed', request.url));
  }
}
