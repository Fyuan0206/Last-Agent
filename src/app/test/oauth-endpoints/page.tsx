"use client";

import { useState } from "react";

export default function OAuthEndpointsTestPage() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [testing, setTesting] = useState(false);

  const testEndpoints = async () => {
    setTesting(true);
    setTestResults([]);

    const endpoints = [
      "https://app.mindos.com/gate/lab/oauth/authorize",
      "https://app.mindos.com/oauth/authorize",
      "https://go.second.me/oauth/authorize",
      "https://app.mindos.com/gate/oauth/authorize",
      "https://gate.mindos.com/oauth/authorize",
    ];

    const results = [];

    for (const endpoint of endpoints) {
      try {
        // 测试端点是否可访问
        const startTime = Date.now();
        const response = await fetch(endpoint, {
          method: "HEAD",
          mode: "no-cors", // 使用 no-cors 避免 CORS 错误
        });
        const endTime = Date.now();
        const duration = endTime - startTime;

        results.push({
          endpoint,
          status: "测试完成",
          duration: `${duration}ms`,
          accessible: true,
        });
      } catch (error: any) {
        results.push({
          endpoint,
          status: "错误",
          error: error.message,
          accessible: false,
        });
      }

      // 短暂延迟，避免请求过快
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    setTestResults(results);
    setTesting(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-2xl font-bold mb-6">SecondMe OAuth 端点测试</h1>

      <div className="mb-6">
        <button
          onClick={testEndpoints}
          disabled={testing}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {testing ? "测试中..." : "测试 OAuth 端点"}
        </button>
      </div>

      <div className="mb-6 bg-white p-4 rounded shadow">
        <h2 className="text-lg font-semibold mb-2">当前配置</h2>
        <pre className="text-sm bg-gray-50 p-2 rounded">
          {JSON.stringify({
            SECONDME_API_BASE_URL: process.env.NEXT_PUBLIC_SECONDME_API_BASE_URL || "未设置",
            SECONDME_OAUTH_URL: process.env.NEXT_PUBLIC_SECONDME_OAUTH_URL || "未设置",
          }, null, 2)}
        </pre>
      </div>

      {testResults.length > 0 && (
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">测试结果</h2>
          <div className="space-y-3">
            {testResults.map((result, index) => (
              <div
                key={index}
                className={`p-3 rounded border ${
                  result.accessible
                    ? "border-green-200 bg-green-50"
                    : "border-red-200 bg-red-50"
                }`}
              >
                <div className="flex justify-between items-center">
                  <code className="text-sm font-mono">{result.endpoint}</code>
                  <span
                    className={`px-2 py-1 text-xs rounded ${
                      result.accessible
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {result.accessible ? "可访问" : "不可访问"}
                  </span>
                </div>
                <div className="mt-1 text-sm text-gray-600">
                  {result.status} • {result.duration || result.error}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 bg-yellow-50 border-l-4 border-yellow-400 p-4">
        <h3 className="text-lg font-semibold text-yellow-800">调试建议</h3>
        <ul className="mt-2 text-yellow-700 space-y-1">
          <li>1. 检查 SecondMe 开发者文档确认正确的 OAuth 端点</li>
          <li>2. 联系 SecondMe 技术支持获取正确的端点信息</li>
          <li>3. 检查网络连接和防火墙设置</li>
          <li>4. 验证 Client ID 和 Secret 是否正确</li>
          <li>5. 确保回调 URL 在 SecondMe 控制台正确注册</li>
        </ul>
      </div>

      <div className="mt-6 bg-blue-50 border-l-4 border-blue-400 p-4">
        <h3 className="text-lg font-semibold text-blue-800">备选方案</h3>
        <div className="mt-2 space-y-2">
          <p className="text-blue-700">
            如果无法确定正确的 OAuth 端点，可以：
          </p>
          <ol className="text-blue-700 list-decimal list-inside space-y-1">
            <li>使用模拟登录进行开发测试</li>
            <li>联系 SecondMe 获取沙箱环境配置</li>
            <li>使用本地模拟的 OAuth 服务</li>
          </ol>
        </div>
      </div>
    </div>
  );
}