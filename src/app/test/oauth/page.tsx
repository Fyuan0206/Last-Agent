"use client";

import { useState } from "react";

export default function OAuthTestPage() {
  const [urls, setUrls] = useState({
    oauthUrl: "",
    loginUrl: "",
    error: "",
  });

  const testOAuthUrl = async () => {
    try {
      // 从环境变量获取
      const oauthUrl = process.env.NEXT_PUBLIC_SECONDME_OAUTH_URL || "https://go.second.me/oauth/";

      // 测试不同的URL组合
      const testUrls = [
        `${oauthUrl}authorize`,
        `${oauthUrl}/authorize`,
        `https://go.second.me/oauth/authorize`,
        `https://app.mindos.com/gate/lab/oauth/authorize`,
      ];

      const results = [];

      for (const testUrl of testUrls) {
        try {
          const response = await fetch(testUrl, { method: "HEAD", redirect: "manual" });
          results.push({
            url: testUrl,
            status: response.status,
            ok: response.ok,
            redirected: response.redirected,
            headers: Object.fromEntries(response.headers.entries()),
          });
        } catch (error: any) {
          results.push({
            url: testUrl,
            error: error.message,
          });
        }
      }

      setUrls({
        oauthUrl,
        loginUrl: `${oauthUrl}authorize`,
        error: JSON.stringify(results, null, 2),
      });
    } catch (error: any) {
      setUrls(prev => ({
        ...prev,
        error: error.message,
      }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-2xl font-bold mb-6">OAuth URL 测试</h1>

      <div className="mb-6">
        <button
          onClick={testOAuthUrl}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          测试 OAuth URL
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">环境变量</h2>
          <pre className="text-sm bg-gray-50 p-2 rounded">
            {JSON.stringify({
              SECONDME_OAUTH_URL: process.env.NEXT_PUBLIC_SECONDME_OAUTH_URL || "未设置",
              SECONDME_API_BASE_URL: process.env.NEXT_PUBLIC_SECONDME_API_BASE_URL || "未设置",
            }, null, 2)}
          </pre>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">生成的URL</h2>
          <div className="space-y-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">OAuth URL:</label>
              <code className="text-sm bg-gray-50 p-1 rounded block break-all">{urls.oauthUrl}</code>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">登录URL:</label>
              <code className="text-sm bg-gray-50 p-1 rounded block break-all">{urls.loginUrl}</code>
            </div>
          </div>
        </div>
      </div>

      {urls.error && (
        <div className="mt-6 bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">测试结果</h2>
          <pre className="text-sm bg-gray-50 p-2 rounded overflow-auto max-h-96">
            {urls.error}
          </pre>
        </div>
      )}

      <div className="mt-8 bg-yellow-50 border-l-4 border-yellow-400 p-4">
        <h3 className="text-lg font-semibold text-yellow-800">调试建议</h3>
        <ul className="mt-2 text-yellow-700 space-y-1">
          <li>1. 检查 SecondMe 文档确认正确的 OAuth 端点</li>
          <li>2. 确保 OAuth URL 以斜杠结尾</li>
          <li>3. 检查网络请求是否被重定向</li>
          <li>4. 验证 Client ID 和 Secret 是否正确</li>
          <li>5. 检查回调 URL 是否在 SecondMe 控制台注册</li>
        </ul>
      </div>
    </div>
  );
}