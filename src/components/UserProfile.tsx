"use client";

import { useEffect, useState } from "react";

interface UserInfo {
  id: string;
  nickname: string;
  avatar: string;
}

interface Shades {
  shades: Array<{
    id: string;
    name: string;
    icon: string;
  }>;
}

export function UserProfile() {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [shades, setShades] = useState<Shades | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserData() {
      try {
        const [infoRes, shadesRes] = await Promise.all([
          fetch("/api/user/info"),
          fetch("/api/user/shades"),
        ]);

        const infoData = await infoRes.json();
        const shadesData = await shadesRes.json();

        if (infoData.code === 0) {
          setUserInfo(infoData.data);
        }
        if (shadesData.code === 0) {
          setShades(shadesData.data);
        }
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchUserData();
  }, []);

  if (loading) {
    return (
      <div className="card p-6 animate-pulse">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gray-200"></div>
          <div className="space-y-2 flex-1">
            <div className="h-5 bg-gray-200 rounded w-32"></div>
            <div className="h-4 bg-gray-200 rounded w-24"></div>
          </div>
        </div>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>
    );
  }

  if (!userInfo) {
    return (
      <div className="card p-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">😔</span>
        </div>
        <p className="text-gray-500">用户信息加载失败</p>
      </div>
    );
  }

  return (
    <div className="card p-6">
      {/* 用户头像和基本信息 */}
      <div className="flex items-start gap-4 mb-6">
        <div className="relative">
          {userInfo.avatar ? (
            <img
              src={userInfo.avatar}
              alt={userInfo.nickname}
              className="w-16 h-16 rounded-full border-4 border-white shadow-sm"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-2xl font-bold shadow-sm">
              {userInfo.nickname?.[0]?.toUpperCase() || "?"}
            </div>
          )}
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 mb-1">{userInfo.nickname}</h3>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
              SecondMe 用户
            </span>
            <span className="text-sm text-gray-500">ID: {userInfo.id.slice(0, 8)}...</span>
          </div>
        </div>
      </div>

      {/* 兴趣标签 */}
      {shades && shades.shades.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
              <span className="text-purple-600">🏷️</span>
            </div>
            <h4 className="font-semibold text-gray-900">兴趣标签</h4>
            <span className="text-xs text-gray-500 ml-auto">{shades.shades.length} 个</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {shades.shades.map((shade) => (
              <span
                key={shade.id}
                className="px-3 py-1.5 bg-gradient-to-br from-gray-50 to-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:border-gray-300 transition-colors"
              >
                <span className="mr-1.5">{shade.icon}</span>
                {shade.name}
              </span>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3">
            这些兴趣标签将用于生成 AI 代理的个性特征
          </p>
        </div>
      )}

      {/* 数据来源说明 */}
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>数据来源：SecondMe 用户信息 API</span>
        </div>
      </div>
    </div>
  );
}
