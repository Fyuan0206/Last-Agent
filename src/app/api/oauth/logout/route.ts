import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const response = NextResponse.json({
      code: 0,
      message: '已退出当前会话 OAuth 登录'
    });

    // 清除OAuth相关cookies
    response.cookies.delete('niuma_oauth_at');
    response.cookies.delete('niuma_oauth_rt');
    response.cookies.delete('niuma_oauth_state');
    
    // 清除现有的会话cookies
    response.cookies.delete('user_id');
    response.cookies.delete('access_token');
    response.cookies.delete('refresh_token');

    return response;
  } catch (error) {
    return NextResponse.json(
      { error: '退出登录失败' },
      { status: 500 }
    );
  }
}
