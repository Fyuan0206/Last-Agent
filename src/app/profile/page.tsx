"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface SecondMeUser {
  id: string;
  nickname: string;
  avatar: string;
  bio?: string;
  created_at?: string;
}

interface SecondMeShade {
  id: string;
  name: string;
  description?: string;
  color?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [userInfo, setUserInfo] = useState<SecondMeUser | null>(null);
  const [shades, setShades] = useState<SecondMeShade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  async function fetchUserProfile() {
    try {
      setLoading(true);
      setError(null);

      // 获取用户信息
      const userResponse = await fetch("/api/user/info");
      const userData = await userResponse.json();

      if (userData.code === 0) {
        setUserInfo(userData.data);
      } else {
        throw new Error(userData.message || "无法获取用户信息");
      }

      // 获取兴趣标签
      const shadesResponse = await fetch("/api/user/shades");
      const shadesData = await shadesResponse.json();

      if (shadesData.code === 0 && shadesData.data.shades) {
        setShades(shadesData.data.shades);
      }
    } catch (error: any) {
      console.error("Failed to fetch user profile:", error);
      setError(error.message || "获取个人信息失败");

      // 如果未登录，重定向到首页
      if (error.message?.includes("未登录")) {
        router.push("/");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-600">加载个人信息中...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50">
        <div className="max-w-md w-full p-8 bg-white rounded-2xl shadow-lg text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">加载失败</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <button
              onClick={fetchUserProfile}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:shadow-md"
            >
              重试
            </button>
            <Link
              href="/"
              className="block w-full px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              返回首页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-cyan-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* 返回链接 */}
        <Link href="/" className="text-gray-600 hover:text-gray-900 inline-flex items-center gap-2 mb-8">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回首页
        </Link>

        <div className="card">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6 mb-8">
            {/* 用户头像 */}
            <div className="relative">
              {userInfo?.avatar ? (
                <img
                  src={userInfo.avatar}
                  alt={userInfo.nickname}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-400 to-orange-400 border-4 border-white shadow-lg flex items-center justify-center text-white text-3xl font-bold">
                  {userInfo?.nickname?.[0] || "?"}
                </div>
              )}
            </div>

            {/* 用户信息 */}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{userInfo?.nickname || "未命名用户"}</h1>
              {userInfo?.bio && (
                <p className="text-gray-600 mb-4">{userInfo.bio}</p>
              )}
              <div className="flex flex-wrap gap-3">
                <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  SecondMe 用户
                </div>
                {userInfo?.id && (
                  <div className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-mono">
                    ID: {userInfo.id.substring(0, 8)}...
                  </div>
                )}
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-3">
              <Link
                href="/game/create-agent"
                className="px-4 py-2 bg-gradient-to-r from-pink-500 to-orange-500 text-white font-semibold rounded-lg hover:shadow-md"
              >
                创建 AI 代理
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                退出登录
              </button>
            </div>
          </div>

          {/* 兴趣标签 */}
          {shades.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">🎨 兴趣标签</h2>
              <div className="flex flex-wrap gap-3">
                {shades.map((shade) => (
                  <div
                    key={shade.id}
                    className="px-4 py-2 rounded-lg border-2 border-gray-200 bg-white hover:border-pink-300 transition-colors"
                    style={shade.color ? { borderColor: shade.color } : {}}
                  >
                    <div className="font-medium text-gray-900">{shade.name}</div>
                    {shade.description && (
                      <div className="text-sm text-gray-600 mt-1">{shade.description}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI 代理信息 */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">🤖 我的 AI 代理</h2>
            <div className="bg-gradient-to-r from-pink-50 to-orange-50 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">基于你的兴趣创建的 AI 代理</h3>
                  <p className="text-gray-600 mt-1">
                    你的 AI 代理将基于以上兴趣标签生成个性，在荒岛上自主生存和博弈
                  </p>
                </div>
                <Link
                  href="/game/create-agent"
                  className="px-4 py-2 bg-gradient-to-r from-pink-500 to-orange-500 text-white font-semibold rounded-lg hover:shadow-md"
                >
                  创建代理
                </Link>
              </div>
            </div>
          </div>

          {/* 游戏统计 */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">📊 游戏统计</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl">
                <div className="text-sm text-gray-600">创建代理</div>
                <div className="text-2xl font-bold text-gray-900">0</div>
                <div className="text-xs text-gray-500">尚未创建</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl">
                <div className="text-sm text-gray-600">参与游戏</div>
                <div className="text-2xl font-bold text-gray-900">0 天</div>
                <div className="text-xs text-gray-500">等待开始</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl">
                <div className="text-sm text-gray-600">观众下注</div>
                <div className="text-2xl font-bold text-gray-900">0 次</div>
                <div className="text-xs text-gray-500">暂无记录</div>
              </div>
            </div>
          </div>
        </div>

        {/* 功能导航 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <Link
            href="/game/create-agent"
            className="card hover:shadow-lg transition-shadow text-center"
          >
            <div className="text-4xl mb-3">🤖</div>
            <h3 className="font-bold text-gray-900">创建 AI 代理</h3>
            <p className="text-sm text-gray-600 mt-1">基于你的兴趣创建个性化 AI 代理</p>
          </Link>
          <Link
            href="/game/watch"
            className="card hover:shadow-lg transition-shadow text-center"
          >
            <div className="text-4xl mb-3">👁️</div>
            <h3 className="font-bold text-gray-900">观看游戏</h3>
            <p className="text-sm text-gray-600 mt-1">实时观看 AI 代理的生存博弈</p>
          </Link>
          <Link
            href="/game/my-agent"
            className="card hover:shadow-lg transition-shadow text-center"
          >
            <div className="text-4xl mb-3">📈</div>
            <h3 className="font-bold text-gray-900">我的代理</h3>
            <p className="text-sm text-gray-600 mt-1">查看你的 AI 代理状态和进展</p>
          </Link>
        </div>
      </div>
    </div>
  );
}