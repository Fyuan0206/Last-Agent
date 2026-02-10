"use client";

import Link from "next/link";

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
          🔐
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">SecondMe OAuth 演示</h1>
        <p className="text-gray-600 mb-8">
          这是一个演示页面，展示如何集成 SecondMe OAuth 登录流程。
        </p>

        <div className="space-y-4">
          <a
            href="/api/auth/login/direct?next=/demo"
            className="block w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
          >
            体验 OAuth 登录
          </a>
          
          <Link
            href="/"
            className="block w-full py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors"
          >
            返回首页
          </Link>
        </div>

        <div className="mt-8 text-left text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
          <p className="font-semibold mb-2">流程说明：</p>
          <ol className="list-decimal pl-4 space-y-1">
            <li>点击登录按钮跳转到 SecondMe 授权页</li>
            <li>用户同意授权</li>
            <li>回调到 /api/auth/callback</li>
            <li>获取 Access Token 和用户信息</li>
            <li>创建用户会话并重定向回来源页面</li>
          </ol>
        </div>
      </div>
    </div>
  );
}