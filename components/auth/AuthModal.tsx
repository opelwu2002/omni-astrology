'use client';

/**
 * 會員登入 / 註冊對話框組件 (AuthModal)
 * 1. 徹底移除第三方登入（Google / LINE / GitHub）
 * 2. 註冊瘦身（第一階段 1-3）：註冊只留 Email＋密碼，姓名、電話、公司、
 *    統編、行業、地址全部移到結帳／開立發票時才填；後端以 Email 前綴為預設顯示名稱
 * 3. 登入表單完全不動
 */
import React, { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import {
  Sparkles,
  X,
  Lock,
  Mail,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export default function AuthModal() {
  const isAuthModalOpen = useAuthStore((state) => state.isAuthModalOpen);
  const authModalMode = useAuthStore((state) => state.authModalMode);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);

  const [mode, setMode] = useState<'login' | 'register'>(authModalMode);

  // 登入表單狀態
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // 註冊表單狀態：只留 Email＋密碼
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isAuthModalOpen) return null;

  // 註冊表單檢核：只剩 Email 格式與密碼 ≥6 碼
  const validateRegisterForm = (): boolean => {
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErrorMessage('請填寫正確格式的電子郵件 (Email)');
      return false;
    }
    if (!password || password.length < 6) {
      setErrorMessage('設定安全密碼長度至少需 6 碼以上');
      return false;
    }
    return true;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!loginEmail.trim() || !loginPassword) {
      setErrorMessage('請輸入電子郵件與密碼');
      return;
    }

    const res = await login(loginEmail.trim(), loginPassword);
    if (!res.success) {
      setErrorMessage(res.error || '帳號或密碼錯誤');
    } else {
      setSuccessMessage('登入成功！正在載入會員專屬權益...');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!validateRegisterForm()) return;

    const res = await register({
      email: email.trim().toLowerCase(),
      password,
    });

    if (!res.success) {
      setErrorMessage(res.error || '註冊失敗');
    } else {
      setSuccessMessage('註冊成功！已為你建立會員帳號，現在可以直接登入使用。');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-purple-500/40 rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100 my-8">
        {/* 關閉按鈕 */}
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* 標題 */}
        <div className="flex items-center gap-3 pb-3 mb-3 border-b border-slate-800">
          <div className="p-2 rounded-xl bg-purple-600/20 text-purple-300 border border-purple-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              {mode === 'login' ? '會員安全登入' : '新會員註冊'}
            </h3>
            <p className="text-xs text-slate-400">
              {mode === 'login'
                ? '請使用註冊的 Email 帳號與密碼安全登入'
                : '只需 Email 與密碼，30 秒完成；姓名、發票資料等到結帳時再填就好'}
            </p>
          </div>
        </div>

        {/* 模式切換 */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-950 rounded-xl mb-4 border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMessage('');
            }}
            className={`py-1.5 text-xs font-semibold rounded-lg transition ${
              mode === 'login'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            舊會員登入
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMessage('');
            }}
            className={`py-1.5 text-xs font-semibold rounded-lg transition ${
              mode === 'register'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            新會員註冊
          </button>
        </div>

        {/* 提示訊息 */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <span className="leading-relaxed">{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* 模式 A：舊會員登入表單 */}
        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-purple-400" />
                電子郵件 (Email) 或帳號
              </label>
              <input
                type="text"
                required
                placeholder="例：opelwu2002@gmail.com 或 admin"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-purple-400" />
                密碼
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-2.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium rounded-xl shadow-lg shadow-purple-900/40 text-sm transition cursor-pointer disabled:opacity-50"
            >
              {isLoading ? '安全登入中...' : '登入會員中心'}
            </button>
          </form>
        ) : (
          /* 模式 B：新會員註冊表單（只留 Email＋密碼） */
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            {/* 1. 電子郵件 */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-purple-400" />
                電子郵件 (Email) <span className="text-rose-400">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="例：user@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            {/* 2. 設定密碼 */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-purple-400" />
                設定安全密碼 (至少 6 碼) <span className="text-rose-400">*</span>
              </label>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-3 py-2.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium rounded-xl shadow-lg shadow-purple-900/40 text-sm transition cursor-pointer disabled:opacity-50"
            >
              {isLoading ? '註冊中...' : '免費註冊'}
            </button>

            <p className="text-[11px] text-slate-400 leading-relaxed text-center pt-1">
              註冊後可用同一組 Email 與密碼登入。姓名、電話、公司、統編與地址等資料，未來結帳開立發票時再填寫即可。
            </p>
          </form>
        )}

      </div>
    </div>
  );
}
