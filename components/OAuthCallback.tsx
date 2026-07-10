import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { oauthApi, OAuthAccount } from '../services/api';
import { getRuntimeBasePath } from '../utils/urlHelper';

interface OAuthCallbackProps {
  onSuccess: (token: string, account: OAuthAccount) => void;
  onError: (error: string) => void;
}

type CallbackStatus = 'processing' | 'success' | 'error';

const OAuthCallback: React.FC<OAuthCallbackProps> = ({ onSuccess, onError }) => {
  const [status, setStatus] = useState<CallbackStatus>('processing');
  const [message, setMessage] = useState('正在处理登录...');

  useEffect(() => {
    const handleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const urlToken = urlParams.get('token');

      if (!code && !urlToken) {
        setStatus('error');
        setMessage('缺少授权码，请重新登录');
        onError('缺少授权码');
        return;
      }

      try {
        setMessage('正在验证授权...');

        let token: string;
        let account: OAuthAccount;

        if (urlToken) {
          // 后端已完成 code 换取，直接用 token 获取用户信息
          token = urlToken;
          const userResp = await oauthApi.getCurrentUser(token);
          if (!userResp.success || !userResp.data) {
            throw new Error('获取用户信息失败');
          }
          account = userResp.data;
        } else {
          // 用 code 换取 token
          const response = await oauthApi.exchangeCodeForToken(code!);
          // 兼容两种返回格式：{ code: 0 } 或 { message: 'success' }
          const ok = response.code === 0 || response.message === 'success';
          if (!ok || !response.data?.token) {
            throw new Error(response.message || '换取 token 失败');
          }
          token = response.data.token;
          account = response.data.account;
        }

        // 保存 token 到 localStorage
        localStorage.setItem('oauth_token', token);
        localStorage.setItem('oauth_account', JSON.stringify(account));

        // 清理 URL 中的 code 参数，避免刷新时重复提交
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, '', cleanUrl);

        setStatus('success');
        setMessage('登录成功！正在跳转...');

        // 通知父组件登录成功
        onSuccess(token, account);

      } catch (error) {
        console.error('OAuth callback error:', error);
        setStatus('error');
        const errorMessage = error instanceof Error ? error.message : '登录失败，请重试';
        setMessage(errorMessage);
        onError(errorMessage);
      }
    };

    handleCallback();
  }, [onSuccess, onError]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[300] flex items-center justify-center bg-[#FFFDF5]"
    >
      <div className="text-center p-8 max-w-md">
        {status === 'processing' && (
          <>
            <Loader2 className="w-16 h-16 text-yellow-600 animate-spin mx-auto mb-6" />
            <h2 className="text-xl font-bold text-yellow-900 mb-2">正在登录</h2>
            <p className="text-yellow-700">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', duration: 0.5 }}
            >
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
            </motion.div>
            <h2 className="text-xl font-bold text-green-700 mb-2">登录成功</h2>
            <p className="text-green-600">{message}</p>
          </>
        )}

        {status === 'error' && (
          <>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', duration: 0.5 }}
            >
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
            </motion.div>
            <h2 className="text-xl font-bold text-red-700 mb-2">登录失败</h2>
            <p className="text-red-600 mb-6">{message}</p>
            <button
              onClick={() => {
                window.location.href = `${getRuntimeBasePath() || ''}/`;
              }}
              className="bg-yellow-900 text-white px-8 py-3 rounded-full font-bold hover:bg-yellow-800 transition-colors"
            >
              返回首页
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default OAuthCallback;

// 工具函数：检测当前 URL 是否为 OAuth 回调
export function isOAuthCallback(): boolean {
  const path = window.location.pathname;
  const search = window.location.search;

  // 检查是否是回调 URL 并且包含 code 参数
  const isCallbackPath = path.includes('/api/v0/auth/oauth/ocbox/callback') ||
                          path.includes('/oauth/callback') ||
                          path === '/';
  const hasCode = search.includes('code=') || search.includes('token=');

  return hasCode && (isCallbackPath || path === '/');
}

// 工具函数：获取 URL 中的 code 参数
export function getOAuthCode(): string | null {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('code');
}

// 工具函数：从 localStorage 获取保存的 token
export function getStoredOAuthToken(): string | null {
  return localStorage.getItem('oauth_token');
}

// 工具函数：从 localStorage 获取保存的账户信息
export function getStoredOAuthAccount(): OAuthAccount | null {
  const stored = localStorage.getItem('oauth_account');
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

// 工具函数：清除 OAuth 存储
export function clearOAuthStorage(): void {
  localStorage.removeItem('oauth_token');
  localStorage.removeItem('oauth_account');
}
