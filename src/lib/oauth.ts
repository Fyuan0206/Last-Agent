// OAuth 登录相关工具函数

// 生成OAuth状态
function oauthState() {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

// API调用工具
async function api(path: string, options: RequestInit = {}) {
  const method = options.method || 'GET';
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const body = options.body ? JSON.stringify(options.body) : undefined;

  try {
    const response = await fetch(path, { 
      method, 
      headers, 
      body, 
      credentials: 'include' 
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || data.message || '请求失败');
    }
    return data;
  } catch (error) {
    console.error(`API Error [${path}]:`, error);
    throw error;
  }
}

// 登录点击事件
export async function onLoginClick(event: React.MouseEvent) {
  event.preventDefault();
  const state = oauthState();
  sessionStorage.setItem('oauth_state', state);

  try {
    const res = await api('/api/oauth/authorize-url');
    const authorizeUrl = res?.data?.url || res?.url || '';
    if (authorizeUrl) {
      window.location.href = authorizeUrl;
    } else {
      throw new Error('无法获取授权链接');
    }
  } catch (error) {
    console.error('登录失败:', error);
    throw error;
  }
}

// 退出登录点击事件
export async function onLogoutClick() {
  try {
    await api('/api/oauth/logout', { method: 'POST' });
    return true;
  } catch (error) {
    console.error('退出失败:', error);
    throw error;
  }
}

// 检查是否可以操作（已登录）
export function canOperate(session: any) {
  return !!session?.userId;
}
