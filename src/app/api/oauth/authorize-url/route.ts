import { NextResponse } from 'next/server';

// 生成OAuth状态
function oauthState() {
  return `st_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

// 构建OAuth授权URL
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const state = url.searchParams.get('state') || oauthState();
    const clientId = url.searchParams.get('clientId') || process.env.SECONDME_CLIENT_ID;
    const redirectUri = url.searchParams.get('redirectUri') || process.env.SECONDME_REDIRECT_URI;
    
    if (!clientId || !redirectUri) {
      return NextResponse.json(
        { error: '缺少必要的OAuth配置' },
        { status: 400 }
      );
    }

    const authInfo = {
      url: `${process.env.SECONDME_OAUTH_URL}?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&state=${state}`,
      state,
      clientId,
      redirectUri
    };

    // 设置state cookie
    const response = NextResponse.json({
      code: 0,
      message: 'success',
      data: authInfo
    });

    response.cookies.set('niuma_oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 10 * 60
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: '生成授权链接失败' },
      { status: 500 }
    );
  }
}
