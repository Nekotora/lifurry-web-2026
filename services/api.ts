const API_BASE = import.meta.env.VITE_API_URL || '/api';

/** Proxy external avatar URLs through our server to bypass CORS */
export function proxyAvatarUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  // Only proxy absolute http(s) URLs on external domains
  if (/^https?:\/\//i.test(url)) {
    return `${API_BASE}/avatar-proxy?url=${encodeURIComponent(url)}`;
  }
  return url;
}

/** 获取或分配 lifurry 站内 UID（6位顺序编号） */
export async function fetchSiteUid(uuid: string): Promise<number | null> {
  try {
    const res = await fetch(`${API_BASE}/uid-mapping?uuid=${encodeURIComponent(uuid)}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.success ? data.uid : null;
  } catch {
    return null;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers as Record<string, string>,
  };

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });


  let data;
  try {
    data = await response.json();
  } catch {

    if (!response.ok) {
      throw new Error(`请求失败: ${response.status} ${response.statusText}`);
    }
    return {} as T;
  }

  if (!response.ok) {

    if (response.status === 401 && !endpoint.includes('/auth/refresh')) {
      const refreshed = await refreshToken();
      if (refreshed) {

        return request(endpoint, options);
      }
    }
    throw new Error(data.error || '请求失败');
  }

  return data;
}




async function refreshToken(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });

    if (response.ok) {
      const data = await response.json().catch(() => null) as any;
      return !!data?.success;
    }


    return false;
  } catch (error) {

    return false;
  }
}


/* ========== V0 Backend API (api.lifurry.com) ========== */

export interface V0FurryCard {
  id: number;
  orderId: number;
  accountId: number;
  ticketId: number;
  activityId: number;
  activityName: string;
  name: string | null;
  banner: string | null;
  status: number; // 1=可编辑, 2=已提交, 3=处理中, 4=已完成, 5=已失效, 6=删除
}

export interface V0IdCard {
  id: number;
  orderId: number;
  accountId: number;
  ticketId: number;
  activityId: number;
  activityName: string;
  status: number;
  name: string | null;
  ethnicity: string | null;
  sign: string | null;
  banner: string | null;
}

interface V0Order {
  id: number;
  uuid: string;
  ticketId: number;
  ticketName: string;
  accountId: number;
  type: string;
  status: string;
  createdAt: number;
  updatedAt: number;
}

interface V0PageData<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
}

interface V0Response<T> {
  code: number;
  message: string;
  data: T;
}

async function v0Request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('oauth_token');
  const url = `${API_BASE}/v0${endpoint}`;
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    // 尝试解析错误信息，5xx 可能返回 HTML
    let msg = `请求失败 (${response.status})`;
    try { const j = await response.json(); if (j.message) msg = j.message; } catch { /* non-JSON response */ }
    throw new Error(msg);
  }
  const json: V0Response<T> = await response.json();
  if (json.code !== 0) throw new Error(json.message || '请求失败');
  return json.data;
}

export interface User {
  id: string;
  phone?: string;
  email?: string;
  name: string;
  role: 'RESIDENT' | 'ADMIN' | 'SUPER_ADMIN';
  avatar?: string;
  bio?: string;
  race?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'BANNED' | 'DELETED';
  createdAt: string;
  updatedAt: string;
}

// OAuth 用户信息（来自次元箱授权）
export interface OAuthAccount {
  id: number;
  uuid: string;
  phone: string | null;
  created_at: number;
  verified: boolean;
  administrator: boolean;
  username: string;
  nickname: string | null;
  avatar: string | null;
  email: string;
  background: string | null;
  color: string | null;
}

// OAuth 授权 URL 响应
export interface OAuthAuthorizeResponse {
  code: number;
  message: string;
  data: {
    url: string;
  };
}

// OAuth 回调响应
export interface OAuthCallbackResponse {
  code: number;
  message: string;
  data: {
    token: string;
    account: OAuthAccount;
  };
}

export interface AuthResponse {
  success: boolean;
  data?: {
    user: User;
  };
  error?: string;
}

export const authApi = {



  register: async (data: {
    phone: string;
    password: string;
    name: string;
    email?: string;
  }): Promise<AuthResponse> => {
    const response = await request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response;
  },




  login: async (identifier: string, password: string): Promise<AuthResponse> => {
    const response = await request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    return response;
  },




  logout: async (): Promise<void> => {
    await request('/auth/logout', { method: 'POST' });
  },




  getCurrentUser: async (): Promise<{ success: boolean; data?: User }> => {
    try {
      return await request('/users/profile');
    } catch (error) {

      if (error instanceof Error && error.message.includes('401')) {
        return { success: false };
      }
      throw error;
    }
  },
};

// OAuth 认证 API（次元箱授权登录）
export const oauthApi = {
  // 获取 OAuth 授权链接
  getAuthorizeUrl: async (): Promise<OAuthAuthorizeResponse> => {
    const response = await fetch(`${API_BASE}/v0/auth/oauth/authorize`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`获取授权链接失败: ${response.status}`);
    }

    return response.json();
  },

  // 用 code 换取 token
  exchangeCodeForToken: async (code: string): Promise<OAuthCallbackResponse> => {
    const response = await fetch(`${API_BASE}/v0/auth/oauth/callback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ code }),
    });

    if (!response.ok) {
      let msg = `换取 token 失败: ${response.status}`;
      if (response.status === 400) msg = '授权码已过期，请重新登录';
      throw new Error(msg);
    }

    return response.json();
  },

  // 获取当前 OAuth 登录用户信息（使用 token）
  getCurrentUser: async (token: string): Promise<{ success: boolean; data?: OAuthAccount }> => {
    try {
      const response = await fetch(`${API_BASE}/v0/account/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
      });

      if (!response.ok) {
        return { success: false };
      }

      const json = await response.json();
      // 次元箱 API 返回格式: { code: 0, data: OAuthAccount }
      const account = json.data || json;
      return { success: true, data: account };
    } catch {
      return { success: false };
    }
  },

  // 获取当前 v0 账户资料，避免页面启动时只依赖本地缓存
  getProfile: async (): Promise<{ success: boolean; data?: OAuthAccount }> => {
    try {
      const account = await v0Request<OAuthAccount>('/account');
      return { success: true, data: account };
    } catch {
      return { success: false };
    }
  },

  // OAuth 登出
  logout: async (token: string): Promise<void> => {
    try {
      await fetch(`${API_BASE}/v0/auth/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        credentials: 'include',
      });
    } catch {
      // 忽略登出错误
    }
  },
};



export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const userApi = {



  getUsers: async (params?: {
    page?: number;
    limit?: number;
    role?: string;
    status?: string;
    search?: string;
  }): Promise<{ success: boolean; data: PaginatedResponse<User> }> => {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          query.set(key, String(value));
        }
      });
    }
    return request(`/users?${query.toString()}`);
  },




  updateRole: async (userId: string, role: string): Promise<{ success: boolean; data?: User }> => {
    return request(`/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  },




  banUser: async (userId: string): Promise<{ success: boolean }> => {
    return request(`/users/${userId}/ban`, { method: 'POST' });
  },




  unbanUser: async (userId: string): Promise<{ success: boolean }> => {
    return request(`/users/${userId}/unban`, { method: 'POST' });
  },




  getStats: async (): Promise<{
    success: boolean; data: {
      total: number;
      residents: number;
      admins: number;
      superAdmins: number;
      active: number;
      banned: number;
    }
  }> => {
    return request('/users/stats');
  },




  updateProfile: async (data: {
    name?: string;
    avatar?: string;
    bio?: string;
    race?: string;
    phone?: string;
  }): Promise<{ success: boolean; data?: User }> => {
    return request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },




  changePassword: async (currentPassword: string, newPassword: string): Promise<{ success: boolean }> => {
    return request('/users/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  getIdCards: async (): Promise<{ success: boolean; data?: any[] }> => {
    try { return await request('/users/id-cards'); } catch { return { success: false, data: [] }; }
  },

  getTickets: async (): Promise<{ success: boolean; data?: any[] }> => {
    try { return await request('/users/tickets'); } catch { return { success: false, data: [] }; }
  },
};

export interface WalletTicket {
  id: string;
  eventName?: string;
  verified: boolean;
  qrCodeUrl?: string;
  qrCodePayload?: string;
}

export interface TicketQrCodeData {
  ticketId: string;
  qrCodeUrl: string;
  qrCodePayload?: string;
  expiresAt?: string;
}

export const ticketApi = {
  /** 票夹列表 — 从 v0 订单接口获取 */
  getMyTickets: async (): Promise<{ success: boolean; data: WalletTicket[] }> => {
    try {
      const result = await v0Request<V0PageData<V0Order>>('/order?page=1&size=100&type=TICKET');

      const tickets: WalletTicket[] = result.items.map(o => ({
        id: String(o.id),
        eventName: o.ticketName,
        verified: o.status === 'USED' || o.status === 'CHECKED_IN',
        qrCodePayload: `LIFURRY-ORDER-${o.uuid}`,
      }));
      return { success: true, data: tickets };
    } catch {
      return { success: false, data: [] };
    }
  },

  /** 获取票据二维码（预留接口） */
  getTicketQrCode: async (ticketId: string): Promise<{ success: boolean; data?: TicketQrCodeData }> => {
    return request(`/tickets/${ticketId}/qr`);
  },

  /** 刷新二维码（预留接口） */
  refreshTicketQrCode: async (ticketId: string): Promise<{ success: boolean; data?: TicketQrCodeData }> => {
    return request(`/tickets/${ticketId}/qr/refresh`, { method: 'POST' });
  },

  /** 票据核验（预留接口） */
  verifyTicket: async (ticketId: string, verifyCode: string): Promise<{ success: boolean }> => {
    return request(`/tickets/${ticketId}/verify`, {
      method: 'POST',
      body: JSON.stringify({ verifyCode }),
    });
  },
};

/* ========== 兽牌 Badge API ========== */

export interface Badge {
  id: string;
  imageUrl: string;
  event: string;
  year: string;
  location?: string;
  date?: string;
  status: 'verified' | 'pending' | 'producing' | 'customizable';
  // V0 backend fields
  v0Id?: number;
  v0Status?: number;
  v0Name?: string | null;
  v0Banner?: string | null;
}

function mapFurryCardStatus(status: number): Badge['status'] {
  switch (status) {
    case 1: return 'customizable';
    case 2: return 'pending';
    case 3: return 'producing';
    default: return 'verified';
  }
}

export const badgeApi = {
  /** 获取用户兽牌列表 — 从 v0 furry-card 接口获取 */
  getMyBadges: async (): Promise<{ success: boolean; data: Badge[] }> => {
    try {
      const result = await v0Request<V0PageData<V0FurryCard>>('/furry-card?page=1&size=100');

      const badges: Badge[] = result.items
        .filter(c => c.status !== 5 && c.status !== 6)
        .map(c => ({
          id: String(c.id),
          imageUrl: c.banner || '',
          event: c.name || '2026接触季',
          year: '2026',
          status: mapFurryCardStatus(c.status),
          v0Id: c.id,
          v0Status: c.status,
          v0Name: c.name,
          v0Banner: c.banner,
        }));
      return { success: true, data: badges };
    } catch {
      return { success: false, data: [] };
    }
  },

  /** 上传文件到 v0 对象存储 */
  uploadFile: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const result = await v0Request<{ url: string }>('/file/upload', {
      method: 'POST',
      body: formData,
    });
    return result.url;
  },

  /** 更新兽牌信息 */
  updateFurryCard: async (id: number, data: { name?: string; banner?: string }): Promise<void> => {
    await v0Request(`/furry-card/${id}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

export const idCardApi = {
  /** 获取用户身份证列表 */
  getMyIdCards: async (): Promise<V0IdCard[]> => {
    try {
      const result = await v0Request<V0PageData<V0IdCard>>('/id-card?page=1&size=100');
      return result.items.filter(c => c.status !== 5 && c.status !== 6);
    } catch {
      return [];
    }
  },

  /** 更新身份证信息 */
  updateIdCard: async (id: number, data: { name?: string; ethnicity?: string; sign?: string; banner?: string }): Promise<void> => {
    await v0Request(`/id-card/${id}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

export interface Content {
  id: string;
  type: 'PAGE' | 'NEWS' | 'RESIDENT' | 'TICKET' | 'BANNER' | 'CONFIG';
  slug: string;
  titleCn: string;
  titleEn?: string;
  titleJp?: string;
  contentCn?: string;
  contentEn?: string;
  contentJp?: string;
  metadata?: string;
  image?: string;
  images?: string;
  sortOrder: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  authorId: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export const contentApi = {



  getContents: async (params?: {
    page?: number;
    limit?: number;
    type?: string;
    status?: string;
    search?: string;
  }): Promise<{ success: boolean; data: PaginatedResponse<Content> }> => {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          query.set(key, String(value));
        }
      });
    }
    return request(`/contents?${query.toString()}`);
  },




  getContent: async (id: string): Promise<{ success: boolean; data?: Content }> => {
    return request(`/contents/${id}`);
  },




  createContent: async (data: Partial<Content>): Promise<{ success: boolean; data?: Content }> => {
    return request('/contents', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },




  updateContent: async (id: string, data: Partial<Content>): Promise<{ success: boolean; data?: Content }> => {
    return request(`/contents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },




  publishContent: async (id: string): Promise<{ success: boolean; data?: Content }> => {
    return request(`/contents/${id}/publish`, { method: 'POST' });
  },




  unpublishContent: async (id: string): Promise<{ success: boolean; data?: Content }> => {
    return request(`/contents/${id}/unpublish`, { method: 'POST' });
  },




  deleteContent: async (id: string): Promise<{ success: boolean }> => {
    return request(`/contents/${id}`, { method: 'DELETE' });
  },




  getStats: async (): Promise<{
    success: boolean; data: {
      total: number;
      published: number;
      draft: number;
      byType: Record<string, number>;
    }
  }> => {
    return request('/contents/stats');
  },
};



export const configApi = {



  getAllConfigs: async (): Promise<{ success: boolean; data: Record<string, unknown> }> => {
    return request('/config');
  },




  getConfig: async (key: string): Promise<{ success: boolean; data: { key: string; value: unknown } }> => {
    return request(`/config/${key}`);
  },




  setConfig: async (key: string, value: unknown, description?: string): Promise<{ success: boolean }> => {
    return request(`/config/${key}`, {
      method: 'PUT',
      body: JSON.stringify({ value, description }),
    });
  },




  bulkUpdate: async (configs: Record<string, unknown>): Promise<{ success: boolean }> => {
    return request('/config/bulk', {
      method: 'PUT',
      body: JSON.stringify({ configs }),
    });
  },




  getPublicConfig: async (): Promise<{ success: boolean; data: Record<string, unknown> }> => {
    return request('/public/config');
  },
};



function getApiOrigin(): string {


  return API_BASE.replace(/\/api\/?$/, '');
}

const PUBLIC_API_BASE = `${getApiOrigin()}/api/public`;

export const publicApi = {



  getConfig: async (): Promise<{ success: boolean; data: Record<string, unknown> }> => {
    try {
      const response = await fetch(`${PUBLIC_API_BASE}/config`, {

        cache: 'no-store',
      });
      if (!response.ok) {
        return { success: false, data: {} };
      }
      return response.json();
    } catch (error) {
      console.error('获取配置失败:', error);
      return { success: false, data: {} };
    }
  },




  getContents: async (type: string, limit?: number): Promise<{ success: boolean; data: Content[] }> => {
    try {
      const query = new URLSearchParams({ type });
      if (limit) query.set('limit', String(limit));
      const response = await fetch(`${PUBLIC_API_BASE}/contents?${query.toString()}`, {

        cache: 'no-store',
      });
      if (!response.ok) {
        return { success: false, data: [] };
      }
      return response.json();
    } catch (error) {
      console.error('获取内容列表失败:', error);
      return { success: false, data: [] };
    }
  },




  getContentBySlug: async (slug: string): Promise<{ success: boolean; data?: Content }> => {
    try {
      const response = await fetch(`${PUBLIC_API_BASE}/contents/${encodeURIComponent(slug)}`, {

        cache: 'no-store',
      });
      if (response.status === 404) {
        return { success: false };
      }
      if (!response.ok) {
        console.error(`获取内容失败: ${response.status} ${response.statusText}`);
        return { success: false };
      }
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('获取内容失败:', error);
      return { success: false };
    }
  },




  getNews: async (limit = 10): Promise<{ success: boolean; data: Content[] }> => {
    return publicApi.getContents('NEWS', limit);
  },




  getGuests: async (limit = 20): Promise<{ success: boolean; data: Content[] }> => {
    return publicApi.getContents('RESIDENT', limit);
  },




  getTickets: async (): Promise<{ success: boolean; data: Content[] }> => {
    return publicApi.getContents('TICKET', 10);
  },




  getPageConfig: async (slug: string): Promise<{ success: boolean; data?: Content }> => {
    return publicApi.getContentBySlug(slug);
  },

  /** 获取世界观标签页配置 */
  getWorldviewConfig: async (): Promise<{ success: boolean; data?: Record<string, unknown> }> => {
    try {
      const result = await publicApi.getContentBySlug('worldview-tabs-config');
      if (result.success && result.data?.metadata) {
        try {
          const parsed = JSON.parse(result.data.metadata);
          return { success: true, data: parsed };
        } catch {
          return { success: false };
        }
      }
      return { success: false };
    } catch (error) {
      console.error('获取世界观配置失败:', error);
      return { success: false };
    }
  },

  /** 获取城中快报页面配置 */
  getNewsPageConfig: async (): Promise<{ success: boolean; data?: Record<string, unknown> }> => {
    try {
      const result = await publicApi.getContentBySlug('news-page-config');
      if (result.success && result.data?.metadata) {
        try {
          const parsed = JSON.parse(result.data.metadata);
          return { success: true, data: parsed };
        } catch {
          return { success: false };
        }
      }
      return { success: false };
    } catch (error) {
      console.error('获取新闻页面配置失败:', error);
      return { success: false };
    }
  },

  /** 获取票务大厅展会须知新闻 */
  getTicketNotices: async (limit = 10): Promise<{ success: boolean; data: Content[] }> => {
    try {
      const result = await publicApi.getNews(limit);
      if (result.success && result.data) {
        // 过滤出标记为展会须知的新闻
        const notices = result.data.filter((item) => {
          try {
            const metadata = JSON.parse(item.metadata || '{}');
            return metadata.showInTicketNotice === true;
          } catch {
            return false;
          }
        });
        return { success: true, data: notices };
      }
      return { success: false, data: [] };
    } catch (error) {
      console.error('获取展会须知失败:', error);
      return { success: false, data: [] };
    }
  },
};



export interface Upload {
  id: string;
  filename: string;
  storedName: string;
  mimeType: string;
  size: number;
  path: string;
  url: string;
  alt?: string;
  category?: string;
  uploaderId: string;
  createdAt: string;
}

export const uploadApi = {



  uploadFile: async (file: File, alt?: string, category?: string): Promise<{ success: boolean; data?: Upload }> => {
    const formData = new FormData();
    formData.append('file', file);
    if (alt) formData.append('alt', alt);
    if (category) formData.append('category', category);

    const response = await fetch(`${API_BASE}/uploads`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });

    return response.json();
  },




  getUploads: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
  }): Promise<{ success: boolean; data: PaginatedResponse<Upload> }> => {
    const query = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          query.set(key, String(value));
        }
      });
    }
    return request(`/uploads?${query.toString()}`);
  },




  deleteUpload: async (id: string): Promise<{ success: boolean }> => {
    return request(`/uploads/${id}`, { method: 'DELETE' });
  },
};

