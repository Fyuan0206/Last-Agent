"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("正在处理登录回调...");

  useEffect(() => {
    async function handleCallback() {
      try {
        const code = searchParams.get("code");
        const state = searchParams.get("state");
        const error = searchParams.get("error");

        if (error) {
          setStatus("error");
          setMessage(`登录失败: ${error}`);
          return;
        }

        if (!code || !state) {
          setStatus("error");
          setMessage("缺少必要的认证参数");
          return;
        }

        // 调用回调API - 使用GET方法，参数在URL中
        const callbackUrl = `/api/auth/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state || "")}`;
        const response = await fetch(callbackUrl);

        let data;
        try {
          data = await response.json();
        } catch (e) {
          // 如果响应不是 JSON，可能是重定向
          if (response.redirected && response.url.includes('/')) {
             setStatus("success");
             setMessage("登录成功！正在跳转...");
             setTimeout(() => {
               router.push("/");
             }, 1000);
             return;
          }
          throw new Error("Invalid response format");
        }

        if (response.ok || data.code === 0) {
          setStatus("success");
          setMessage("登录成功！正在跳转...");

          // 延迟跳转到创建代理页面
          setTimeout(() => {
            router.push("/game/create-agent");
          }, 1500);
        } else {
          setStatus("error");
          setMessage(`登录失败: ${data.message || "未知错误"}`);
        }
      } catch (error) {
        console.error("Callback error:", error);
        setStatus("error");
        setMessage("登录过程中发生错误");
      }
    }

    handleCallback();
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50">
      <div className="max-w-md w-full p-8 bg-white rounded-2xl shadow-lg">
        <div className="text-center">
          {status === "loading" && (
            <>
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-pink-500 mx-auto mb-6"></div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">处理中</h2>
              <p className="text-gray-600">{message}</p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">登录成功！</h2>
              <p className="text-gray-600">{message}</p>
            </>
          )}

          {status === "error" && (
            <>
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">登录失败</h2>
              <p className="text-gray-600 mb-6">{message}</p>
              <div className="space-y-3">
                <Link
                  href="/auth/login"
                  className="block w-full px-4 py-3 bg-gradient-to-r from-pink-500 to-orange-500 text-white font-semibold rounded-lg hover:shadow-md"
                >
                  重新登录
                </Link>
                <Link
                  href="/"
                  className="block w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  返回首页
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-pink-500"></div>
      </div>
    }>
      <CallbackContent />
    </Suspense>
  );
}