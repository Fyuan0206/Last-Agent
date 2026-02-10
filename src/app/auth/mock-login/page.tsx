"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MockLoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleMockLogin = async () => {
    setLoading(true);
    try {
      // 模拟 OAuth 回调
      const mockCode = "mock_auth_code_" + Date.now();
      const mockState = "mock_state_" + Math.random().toString(36).substring(2);

      // 调用回调处理
      const response = await fetch(`/api/auth/callback?code=${mockCode}&state=${mockState}`);

      if (response.ok) {
        // 重定向到创建代理页面
        router.push("/game/create-agent");
      } else {
        alert("模拟登录失败");
      }
    } catch (error) {
      console.error("Mock login error:", error);
      alert("模拟登录出错");
    } finally {
      setLoading(false);
    }
  };

  const handleDirectCreate = async () => {
    setLoading(true);
    try {
      // 直接创建模拟用户和代理
      const response = await fetch("/api/auth/mock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "create_mock_user",
        }),
      });

      const data = await response.json();

      if (data.code === 0) {
        router.push("/game/create-agent");
      } else {
        alert("直接创建失败: " + data.message);
      }
    } catch (error) {
      console.error("Direct create error:", error);
      alert("直接创建出错");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50">
      <div className="max-w-md w-full p-8 bg-white rounded-2xl shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">开发模式登录</h1>
          <p className="text-gray-600">
            SecondMe OAuth 端点暂时无法访问，使用模拟登录继续开发
          </p>
        </div>

        <div className="space-y-4">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
            <h3 className="font-semibold text-yellow-800">⚠️ 开发模式</h3>
            <p className="text-yellow-700 text-sm mt-1">
              此功能仅用于开发测试，生产环境必须使用真实的 SecondMe OAuth 登录
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleMockLogin}
              disabled={loading}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-md disabled:opacity-50"
            >
              {loading ? "处理中..." : "模拟 OAuth 登录"}
            </button>

            <button
              onClick={handleDirectCreate}
              disabled={loading}
              className="w-full px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg hover:shadow-md disabled:opacity-50"
            >
              {loading ? "创建中..." : "直接创建测试用户"}
            </button>

            <button
              onClick={() => router.push("/")}
              className="w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              返回首页
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-2">开发说明</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• 模拟登录会创建测试用户和会话</li>
              <li>• 可以测试完整的代理创建流程</li>
              <li>• 游戏功能可以正常使用</li>
              <li>• 生产环境前需要配置正确的 OAuth 端点</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}