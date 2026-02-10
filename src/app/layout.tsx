import type { Metadata } from "next";
import { Noto_Sans_SC } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { getSession } from "@/lib/auth";

const notoSans = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Last Agent - AI City Survival",
  description: "AI agents based on real personalities compete in an infinite city survival simulation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={notoSans.className}>
        <Navbar />
        {children}
      </body>
    </html>
  );
}

async function Navbar() {
  const session = await getSession();

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">LA</span>
              </div>
              <span className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                Last Agent
              </span>
            </Link>
          </div>

          {/* 导航链接 */}
          <div className="hidden md:flex items-center gap-1">
            <NavLink href="/" icon="🏠">
              首页
            </NavLink>
            <NavLink href="/game" icon="🎮">
              游戏中心
            </NavLink>
            <NavLink href="/game/watch" icon="👁️">
              观看游戏
            </NavLink>
            <NavLink href="/game/map" icon="🗺️">
              城市地图
            </NavLink>
          </div>

          {/* 登录按钮 / 用户信息 */}
          <div className="flex items-center gap-3">
            {session ? (
              <div className="flex items-center gap-4">
                <Link 
                  href="/game/my-agent"
                  className="flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                    {session.userId.slice(0, 1).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline-block font-medium">我的代理</span>
                </Link>
                <a
                  href="/api/auth/logout"
                  className="text-sm text-gray-500 hover:text-red-500 transition-colors"
                >
                  退出
                </a>
              </div>
            ) : (
              <a
                href="/api/auth/login/direct"
                className="btn-primary text-sm px-4 py-2"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                使用 SecondMe 登录
              </a>
            )}
          </div>
        </div>

        {/* 移动端导航 */}
        <div className="md:hidden flex items-center justify-center gap-4 py-3 border-t border-gray-100">
          <MobileNavLink href="/" icon="🏠" label="首页" />
          <MobileNavLink href="/game" icon="🎮" label="游戏" />
          <MobileNavLink href="/game/watch" icon="👁️" label="观看" />
          <MobileNavLink href="/game/map" icon="🗺️" label="地图" />
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, icon, children }: { href: string; icon: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
    >
      <span>{icon}</span>
      <span className="font-medium">{children}</span>
    </Link>
  );
}

function MobileNavLink({ href, icon, label }: { href: string; icon: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-1 px-3 py-2 text-gray-600 hover:text-blue-600 transition-colors"
    >
      <span className="text-lg">{icon}</span>
      <span className="text-xs">{label}</span>
    </Link>
  );
}
