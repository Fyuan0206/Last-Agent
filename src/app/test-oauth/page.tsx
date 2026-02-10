"use client";

import { useState } from "react";
import Link from "next/link";

export default function TestOAuthPage() {
  const [oauthUrl, setOauthUrl] = useState("");
  const [error, setError] = useState("");

  const testOAuth = async () => {
    try {
      // 直接构建 OAuth URL
      const params = new URLSearchParams({
        client_id: "30f12188-1d75-4d2b-96d9-96aee33745b9",
        redirect_uri: "http://localhost:3000/api/auth/callback",
        response_type: "code",
        scope: "user.info user.info.shades chat act",
        state: "test_state_" + Math.random().toString(36).substring(2),
      });

      const baseUrl = "https://go.second.me/oauth/";
      const url = `${baseUrl}?${params.toString()}`;

      setOauthUrl(url);
      setError("");

      // 在新窗口打开
      window.open(url, "_blank");
    } catch (err: any) {
      setError(err.message);
    }
  };

  const testEnvVars = () => {
    const envVars = {
      SECONDME_CLIENT_ID: process.env.SECONDME_CLIENT_ID || "未设置",
      SECONDME_OAUTH_URL: process.env.SECONDME_OAUTH_URL || "未设置",
      SECONDME_REDIRECT_URI: process.env.SECONDME_REDIRECT_URI || "未设置",
    };

    alert(`环境变量检查：\n${JSON.stringify(envVars, null, 2)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-900">OAuth 调试页面</h1>

        <div className="card p-6 mb-6">
          <h2 className="text-xl font-bold mb-4 text-gray-900">问题诊断</h2>
          <p className="text-gray-600 mb-4">
            错误信息：<code className="bg-red-50 text-red-700 px-2 py-1 rounded">Invalid OAuth request: Missing required parameters (client_id, redirect_uri)</code>
          </p>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">可能的原因：</h3>
              <ul className="list-disc pl-5 text-gray-600 space-y-1">
                <li>OAuth URL 配置不正确</li>
                <li>参数没有正确编码</li>
                <li>重定向 URI 不匹配</li>
                <li>Client ID 无效</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-900">手动测试</h2>
            <button
              onClick={testOAuth}
              className="btn-primary w-full mb-4"
            >
              手动构建 OAuth URL 并测试
            </button>

            <button
              onClick={testEnvVars}
              className="btn-secondary w-full"
            >
              检查环境变量
            </button>
          </div>

          <div className="card p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-900">生成的 URL</h2>
            {oauthUrl && (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">生成的 OAuth URL：</p>
                <pre className="text-xs bg-gray-50 p-3 rounded-lg border border-gray-200 overflow-auto">
                  {oauthUrl}
                </pre>
                <a
                  href={oauthUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  直接打开
                </a>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}
          </div>
        </div>

        <div className="card p-6 mt-6">
          <h2 className="text-xl font-bold mb-4 text-gray-900">标准 OAuth 参数</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">参数</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">值</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">说明</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">client_id</td>
                  <td className="px-4 py-3 text-sm text-gray-600">30f12188-1d75-4d2b-96d9-96aee33745b9</td>
                  <td className="px-4 py-3 text-sm text-gray-600">SecondMe 应用 ID</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">redirect_uri</td>
                  <td className="px-4 py-3 text-sm text-gray-600">http://localhost:3000/api/auth/callback</td>
                  <td className="px-4 py-3 text-sm text-gray-600">必须与 SecondMe 控制台配置一致</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">response_type</td>
                  <td className="px-4 py-3 text-sm text-gray-600">code</td>
                  <td className="px-4 py-3 text-sm text-gray-600">授权码模式</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">scope</td>
                  <td className="px-4 py-3 text-sm text-gray-600">user.info user.info.shades chat act</td>
                  <td className="px-4 py-3 text-sm text-gray-600">请求的权限范围</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">state</td>
                  <td className="px-4 py-3 text-sm text-gray-600">随机字符串</td>
                  <td className="px-4 py-3 text-sm text-gray-600">CSRF 防护</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="text-blue-600 hover:text-blue-700 font-medium">
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}