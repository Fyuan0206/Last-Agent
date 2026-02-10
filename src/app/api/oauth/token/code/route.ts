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

// 交换code获取token
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body.code || '').trim();
    const clientId = String(body.clientId || '').trim() || process.env.SECONDME_CLIENT_ID;
    const clientSecret = String(body.clientSecret || '').trim() || process.env.SECONDME_CLIENT_SECRET;
    const redirectUri = String(body.redirectUri || '').trim() || process.env.SECONDME_REDIRECT_URI;

    if (!code) {
      return NextResponse.json(
        { error: '缺少授权码 code' },
        { status: 400 }
      );
    }

    if (!clientId || !clientSecret) {
      return NextResponse.json(
        { error: '缺少 client_id 或 client_secret' },
        { status: 400 }
      );
    }

    if (!redirectUri) {
      return NextResponse.json(
        { error: '缺少 redirect_uri' },
        { status: 400 }
      );
    }

    const tokenResponse = await callLabForm('/api/oauth/token/code', {
      payload: {
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret
      }
    });

    if (!tokenResponse?.data?.accessToken) {
      return NextResponse.json(
        { error: 'OAuth2 换取 token 失败：响应中无 accessToken' },
        { status: 502 }
      );
    }

    const tokenData = tokenResponse.data;
    const response = NextResponse.json({
      code: 0,
      message: 'OAuth2 code 换 token 成功',
      data: {
        token: tokenData
      }
    });

    // 设置cookie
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

    return response;
  } catch (error) {
    console.error('OAuth code 换 token 失败:', error);
    return NextResponse.json(
      { error: '获取 token 失败，请稍后重试' },
      { status: 500 }
    );
  }
}
