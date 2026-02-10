"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function LoginContent() {
  const searchParams = useSearchParams();
  const [isRedirecting, setIsRedirecting] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 检查是否有错误参数
    const errorParam = searchParams.get('error');
    if (errorParam) {
      setError(getErrorMessage(errorParam));
      setIsRedirecting(false);
      return;
    }

    // 直接重定向到直接登录端点
    const redirectToLogin = async () => {
      try {
        setIsRedirecting(true);
        window.location.href = "/api/auth/login/direct";
      } catch (err) {
        setError('重定向失败，请稍后重试');
        setIsRedirecting(false);
      }
    };

    redirectToLogin();
  }, [searchParams]);

  // 根据错误代码获取用户友好的错误信息
  const getErrorMessage = (errorCode: string): string => {
    const errorMessages: Record<string, string> = {
      'no_code': '登录失败：缺少授权码',
      'oauth_failed': '登录失败：OAuth 认证失败',
      'authorization_failed': '登录失败：授权被拒绝',
      'token_failed': '登录失败：获取令牌失败',
      'user_info_failed': '登录失败：获取用户信息失败',
      'missing_code': '登录失败：缺少授权码',
      'callback_failed': '登录失败：回调处理失败',
    };

    return errorMessages[errorCode] || `登录失败：${errorCode}`;
  };

  // 重新尝试登录
  const handleRetry = () => {
    setError(null);
    setIsRedirecting(true);
    window.location.href = "/api/auth/login/direct";
  };

  // 返回首页
  const handleGoHome = () => {
    window.location.href = "/";
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50 p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="text-red-500 text-4xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">登录失败</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleRetry}
              className="px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-amber-700 transition-colors"
            >
              重新尝试
            </button>
            <button
              onClick={handleGoHome}
              className="px-6 py-3 bg-gray-100 text-gray-900 font-semibold rounded-lg hover:bg-gray-200 transition-colors"
            >
              返回首页
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="mb-6">
          <div className="w-16 h-16 mx-auto mb-4">
            <div className="w-full h-full rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">正在登录</h2>
          <p className="text-gray-600">正在跳转到 SecondMe 登录页面...</p>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-500">
            请稍候，系统正在为您准备登录环境
          </p>
        </div>
        
        <div className="text-sm text-gray-500">
          <p>如果页面没有自动跳转，请点击下方链接</p>
          <button
            onClick={() => window.location.href = "/api/auth/login/direct"}
            className="mt-2 text-primary hover:text-amber-700 font-medium underline"
          >
            手动跳转到登录页面
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50">
        <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}