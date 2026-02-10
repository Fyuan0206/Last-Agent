

export interface SecondMeTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface SecondMeUser {
  id: string;
  nickname: string;
  avatar: string;
}

// Generate random state for OAuth CSRF protection
export function generateState(): string {
  return Math.random().toString(36).substring(2, 15) +
         Math.random().toString(36).substring(2, 15);
}

// 检查是否在服务器端环境
function isServerSide() {
  return typeof window === 'undefined';
}

// 服务器端：获取cookies
async function getServerCookies() {
  if (isServerSide()) {
    const { cookies: nextCookies } = await import("next/headers");
    return await nextCookies();
  }
  return null;
}

// 客户端环境：设置cookie
function setClientCookie(name: string, value: string, options: any = {}) {
  const { maxAge, secure = process.env.NODE_ENV === "production", sameSite = "lax" } = options;
  let cookieString = `${name}=${encodeURIComponent(value)}; Path=/; SameSite=${sameSite}`;
  
  if (secure) {
    cookieString += "; Secure";
  }
  
  if (typeof maxAge === "number") {
    cookieString += `; Max-Age=${maxAge}`;
  }
  
  document.cookie = cookieString;
}

// 客户端环境：获取cookie
function getClientCookie(name: string): string | null {
  const cookieValue = document.cookie
    .split('; ')
    .find(row => row.startsWith(`${name}=`))
    ?.split('=')[1];
  return cookieValue ? decodeURIComponent(cookieValue) : null;
}

// 客户端环境：删除cookie
function deleteClientCookie(name: string) {
  document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;`;
}

// Store state in cookie for verification
export async function setState(state: string): Promise<void> {
  const cookieNames = getCookieNames();
  if (isServerSide()) {
    // 服务器端
    const cookieStore = await getServerCookies();
    if (cookieStore) {
      cookieStore.set(cookieNames.state, state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 600, // 10 minutes
      });
    }
  } else {
    // 客户端
    setClientCookie(cookieNames.state, state, {
      maxAge: 600, // 10 minutes
    });
  }
}

// 获取cookie名称
const getCookieNames = () => {
  return {
    access: process.env.SECONDME_OAUTH_COOKIE_ACCESS || 'niuma_oauth_at',
    refresh: process.env.SECONDME_OAUTH_COOKIE_REFRESH || 'niuma_oauth_rt',
    state: process.env.SECONDME_OAUTH_COOKIE_STATE || 'niuma_oauth_state',
    userId: 'user_id'
  };
};

// Verify state from cookie
export async function verifyState(state: string): Promise<boolean> {
  const cookieNames = getCookieNames();
  if (isServerSide()) {
    // 服务器端
    const cookieStore = await getServerCookies();
    if (!cookieStore) return false;
    
    const storedState = cookieStore.get(cookieNames.state)?.value;
    if (!storedState) return false;
    
    // Clear state after verification
    cookieStore.delete(cookieNames.state);
    return storedState === state;
  } else {
    // 客户端
    const storedState = getClientCookie(cookieNames.state);
    if (!storedState) return false;
    
    // Clear state after verification
    deleteClientCookie(cookieNames.state);
    return storedState === state;
  }
}

// Store user session
export async function setSession(tokens: SecondMeTokens, user: SecondMeUser): Promise<void> {
  const cookieNames = getCookieNames();
  if (isServerSide()) {
    // 服务器端
    const cookieStore = await getServerCookies();
    if (cookieStore) {
      cookieStore.set(cookieNames.userId, user.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });

      cookieStore.set(cookieNames.access, tokens.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: tokens.expires_in,
      });

      cookieStore.set(cookieNames.refresh, tokens.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }
  } else {
    // 客户端
    setClientCookie(cookieNames.userId, user.id, {
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    setClientCookie(cookieNames.access, tokens.access_token, {
      maxAge: tokens.expires_in,
    });

    setClientCookie(cookieNames.refresh, tokens.refresh_token, {
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  }
}

// Get current user from session
export async function getSession(): Promise<{ userId: string; accessToken: string } | null> {
  const cookieNames = getCookieNames();
  if (isServerSide()) {
    // 服务器端
    const cookieStore = await getServerCookies();
    if (!cookieStore) return null;
    
    const userId = cookieStore.get(cookieNames.userId)?.value;
    const accessToken = cookieStore.get(cookieNames.access)?.value;

    if (!userId || !accessToken) {
      return null;
    }

    return { userId, accessToken };
  } else {
    // 客户端
    const userId = getClientCookie(cookieNames.userId);
    const accessToken = getClientCookie(cookieNames.access);

    if (!userId || !accessToken) {
      return null;
    }

    return { userId, accessToken };
  }
}

// Clear session
export async function clearSession(): Promise<void> {
  const cookieNames = getCookieNames();
  if (isServerSide()) {
    // 服务器端
    const cookieStore = await getServerCookies();
    if (cookieStore) {
      cookieStore.delete(cookieNames.userId);
      cookieStore.delete(cookieNames.access);
      cookieStore.delete(cookieNames.refresh);
    }
  } else {
    // 客户端
    deleteClientCookie(cookieNames.userId);
    deleteClientCookie(cookieNames.access);
    deleteClientCookie(cookieNames.refresh);
  }
}
