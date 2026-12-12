'use client';

/**
 * Omni-Astrology 四合一全方位中西命理平台 - 主頁面
 * 整合：
 * 1. 徹底修復 Hydration Error (使用 isMounted 客戶端渲染守衛)
 * 2. 響應式 RWD 行動端漢堡選單 (Hamburger Menu)
 * 3. 官方版權與法定公司資訊 Footer (宇沛實業股份有限公司)
 * 4. 漏斗式商業付費報告、會員認證（後台只留直接網址 /admin 進入，不在前台放入口）
 */
import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useProfileStore, QUESTION_INTENT_LABELS, type QuestionIntent } from '@/store/useProfileStore';
import { useAuthStore } from '@/store/useAuthStore';
import { calculateSolarAndUtcTime, logTimeCalculationSummary } from '@/lib/timeUtils';
import { calculateWesternAstrology } from '@/lib/astrology/westernAstrology';
import { calculateBaziChart } from '@/lib/astrology/baziEngine';
import { calculateZiweiChart } from '@/lib/astrology/ziweiEngine';
import { calculateNumerology } from '@/lib/astrology/numerologyEngine';
import { calculateFourteenDimensionsReport } from '@/lib/interpretationEngine';

// 各模組組件
import ProfileForm from '@/components/ProfileForm';
import ProfileList from '@/components/ProfileList';
import TimeEngineCard from '@/components/TimeEngineCard';
import AstrologyChart from '@/components/charts/AstrologyChart';
import ZiweiChart from '@/components/charts/ZiweiChart';
import BaziCard from '@/components/charts/BaziCard';
import NumerologyCard from '@/components/charts/NumerologyCard';
import InterpretationView from '@/components/InterpretationView';
import FourteenDimensionsView from '@/components/FourteenDimensionsView';
import SynastryView from '@/components/SynastryView';
import AuthModal from '@/components/auth/AuthModal';
import IdleTimeoutGuard from '@/components/auth/IdleTimeoutGuard';
import DivinationView from '@/components/divination/DivinationView';
import SiteFooter from '@/components/SiteFooter';

import {
  Sparkles,
  Compass,
  FileText,
  HeartHandshake,
  Clock,
  Users,
  ChevronRight,
  ShieldCheck,
  User,
  LogOut,
  CloudUpload,
  CloudCheck,
  RefreshCw,
  Menu,
  X,
  Gem,
  Flame,
} from 'lucide-react';

export default function HomePage() {
  // 1. 徹底消除 Hydration Error 的客戶端守衛
  const [isMounted, setIsMounted] = useState(false);

  // 手機版漢堡選單狀態
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 會員狀態
  const user = useAuthStore((state) => state.user);
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const logout = useAuthStore((state) => state.logout);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const syncProfilesToCloud = useAuthStore((state) => state.syncProfilesToCloud);

  // 命盤資料狀態
  const profiles = useProfileStore((state) => state.profiles);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);
  // 首頁三步引導：使用者最想問的問題（帶入後續開場文案）
  const intent = useProfileStore((state) => state.intent);
  const setIntent = useProfileStore((state) => state.setIntent);
  const loadExampleProfile = useProfileStore((state) => state.loadExampleProfile);

  // 當前功能分頁 Tab
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'fourteenDimensions' | 'divination' | 'interpretation' | 'synastry' | 'timeEngine' | 'profiles'
  >('dashboard');

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [toastNotification, setToastNotification] = useState<{
    type: 'success' | 'info';
    message: string;
  } | null>(null);

  // 僅在客戶端載入後才啟動
  useEffect(() => {
    setIsMounted(true);
    checkAuth();

    // 檢查 URL 回調參數
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      // 深連結：獨立服務頁的「看完整報告」按鈕用 ?tab= 直接跳到對應分頁
      const tabParam = searchParams.get('tab');
      const validTabs = [
        'dashboard',
        'fourteenDimensions',
        'divination',
        'interpretation',
        'synastry',
        'timeEngine',
        'profiles',
      ] as const;
      if (tabParam && (validTabs as readonly string[]).includes(tabParam)) {
        setActiveTab(tabParam as (typeof validTabs)[number]);
      }
      const isPaymentSuccess = searchParams.get('payment_success') === 'true';

      if (isPaymentSuccess) {
        const orderNo = searchParams.get('orderNo');
        const tier = searchParams.get('tier') || 'level2';
        try {
          const current = JSON.parse(localStorage.getItem('omni_unlocked_tiers') || '["free"]');
          if (!current.includes(tier)) {
            current.push(tier);
            if (tier === 'level3') current.push('level2');
            localStorage.setItem('omni_unlocked_tiers', JSON.stringify(Array.from(new Set(current))));
          }
        } catch {
          // 容錯
        }
        setActiveTab('interpretation');
        setToastNotification({
          type: 'success',
          message: `✓ 綠界科技金流支付成功（單號：${orderNo || '已核可'}）！已即時解鎖專屬報告，紙本發票將於 3 個工作天內掛號寄出。`,
        });
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, [checkAuth]);

  const activeProfile = useMemo(() => {
    if (!isMounted) return null;
    return profiles.find((p) => p.id === activeProfileId) || profiles[0] || null;
  }, [isMounted, profiles, activeProfileId]);

  // 1. 時間引擎推算 (UTC, 真太陽時, DST)
  const timeResult = useMemo(() => {
    if (!activeProfile) return null;
    return calculateSolarAndUtcTime(
      activeProfile.birthDate,
      activeProfile.birthTime,
      activeProfile.location
    );
  }, [activeProfile]);

  // 2. 西洋占星排盤推算 (十大行星, 宮位, 相位)
  const westernChartData = useMemo(() => {
    if (!timeResult || !activeProfile) return null;
    return calculateWesternAstrology(
      new Date(timeResult.utcTimestamp),
      activeProfile.location.latitude,
      activeProfile.location.longitude
    );
  }, [timeResult, activeProfile]);

  // 3. 八字命理排盤推算 (四柱干支, 十神, 五行)
  const baziChartData = useMemo(() => {
    if (!timeResult) return null;
    return calculateBaziChart(timeResult.trueSolarDate, timeResult.trueSolarTimeOnly);
  }, [timeResult]);

  // 4. 紫微斗數排盤推算 (十二宮位, 十四主星, 四化)
  const ziweiChartData = useMemo(() => {
    if (!timeResult || !activeProfile) return null;
    return calculateZiweiChart(
      timeResult.trueSolarDate,
      timeResult.trueSolarTimeOnly,
      activeProfile.gender
    );
  }, [timeResult, activeProfile]);

  // 5. 生命靈數推算 (命運數, 九宮格, 連線)
  const numerologyChartData = useMemo(() => {
    if (!activeProfile) return null;
    return calculateNumerology(activeProfile.birthDate);
  }, [activeProfile]);

  // 控制台輸出日誌
  useEffect(() => {
    if (isMounted && timeResult) {
      logTimeCalculationSummary(timeResult);
    }
  }, [isMounted, timeResult]);

  // 命宮主星
  const mingMajorStar = useMemo(() => {
    if (!ziweiChartData) return '紫微';
    const mingPalace = ziweiChartData.palaces.find((p) => p.name === '命宮');
    return mingPalace?.majorStars[0]?.name || '紫微';
  }, [ziweiChartData]);

  // 個人化開場：只用既有引擎已算出的真實數值組句，不編造運勢斷言。
  // 有選「最想問的問題」時，先指引該問題對應的宮位／指標再看盤。
  const INTENT_FOCUS: Record<QuestionIntent, string> = {
    love: '夫妻宮與命宮主星',
    career: '官祿宮與日主',
    wealth: '財帛宮',
    health: '疾厄宮',
    year: '命宮主星與流年',
  };
  const openingLine = useMemo(() => {
    if (!activeProfile || !westernChartData || !baziChartData || !numerologyChartData) return null;
    const base = `你的命盤排好了：太陽${westernChartData.sunSign}、月亮${westernChartData.moonSign}，命宮主星是${mingMajorStar}，${baziChartData.dayMaster}日主、命運數 ${numerologyChartData.destinyNumber}。`;
    if (!intent) return `${base}下面先看你的紫微方盤與西洋星盤，再往下看 14 維度完整報告。`;
    return `你想問「${QUESTION_INTENT_LABELS[intent]}」——這張盤可以先從「${INTENT_FOCUS[intent]}」看起。${base}`;
  }, [activeProfile, westernChartData, baziChartData, numerologyChartData, mingMajorStar, intent]);

  // 14 維度命理解析報告真實推導計算
  const fourteenDimensionsReport = useMemo(() => {
    if (!westernChartData || !baziChartData || !ziweiChartData || !numerologyChartData || !activeProfile) {
      return null;
    }
    return calculateFourteenDimensionsReport({
      western: westernChartData,
      bazi: baziChartData,
      ziwei: ziweiChartData,
      numerology: numerologyChartData,
      profile: {
        name: activeProfile.name,
        gender: activeProfile.gender,
        birthDate: activeProfile.birthDate,
        birthTime: activeProfile.birthTime,
        locationName: activeProfile.location.name,
      },
    });
  }, [westernChartData, baziChartData, ziweiChartData, numerologyChartData, activeProfile]);

  // 手動同步檔案至雲端
  const handleCloudSync = async () => {
    if (!user) {
      setAuthModalOpen(true, 'login');
      return;
    }
    setIsSyncing(true);
    const ok = await syncProfilesToCloud(profiles);
    setIsSyncing(false);
    if (ok) {
      setSyncSuccess(true);
      setTimeout(() => setSyncSuccess(false), 2500);
    }
  };

  const navTabs = [
    { id: 'dashboard' as const, label: '🌟 命盤全景儀表板', icon: Compass },
    { id: 'fourteenDimensions' as const, label: '🔮 14維度極致命盤', icon: Sparkles },
    { id: 'divination' as const, label: '🎴 神聖線上占卜', icon: Flame },
    { id: 'interpretation' as const, label: '📖 四合一深層解盤', icon: FileText },
    { id: 'synastry' as const, label: '💖 人際關係雙人合盤', icon: HeartHandshake },
    { id: 'timeEngine' as const, label: '⏱️ 時間與地理引擎', icon: Clock },
    { id: 'profiles' as const, label: '👤 個人檔案管理', icon: Users },
  ];

  // 骨架屏：確保伺服器 SSR 渲染與客戶端未水合前完全同構，徹底根除 Hydration Error
  if (!isMounted) {
    return (
      <div className="min-h-screen dream-bg text-[#f6f1fb] flex flex-col justify-between">
        <header className="border-b border-white/10 bg-[#1d1238]/80 h-16 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-fuchsia-400/30 animate-pulse" />
            <div className="h-5 w-48 bg-white/10 rounded-full animate-pulse" />
          </div>
          <div className="h-8 w-24 bg-white/10 rounded-full animate-pulse" />
        </header>

        <div className="max-w-7xl mx-auto px-6 py-12 w-full flex-1 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 rounded-3xl bg-fuchsia-400/15 text-pink-300 flex items-center justify-center border border-fuchsia-300/30 animate-spin">
            <RefreshCw className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-violet-100">
            正在安全水合載入四合一中西命理核心...
          </p>
          <p className="text-xs text-violet-200/60">
            精算 UTC 絕對時間、地方平太陽時與 Spencer 均時差
          </p>
        </div>

        <SiteFooter />
      </div>
    );
  }

  return (
    <main className="min-h-screen dream-bg text-[#f6f1fb] flex flex-col justify-between">
      {/* 登入註冊彈窗 */}
      <AuthModal />

      {/* 閒置 30 分鐘自動登出與個資保護安全守衛 */}
      <IdleTimeoutGuard />

      {/* 頂部導航列 */}
      <header className="border-b border-white/10 bg-[#1d1238]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo 與標題 */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-pink-400 via-fuchsia-500 to-violet-500 flex items-center justify-center shadow-lg shadow-fuchsia-500/30 shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-sm sm:text-lg bg-gradient-to-r from-pink-200 via-violet-200 to-amber-100 bg-clip-text text-transparent">
                Omni-Astrology 四合一全方位命理平台
              </h1>
              <p className="text-[10px] sm:text-[11px] text-violet-200/60 hidden sm:block">
                西洋占星 × 紫微斗數 × 八字四柱 × 生命靈數
              </p>
            </div>
          </div>

          {/* 右側操作區 (桌機版會員狀態 + 手機版漢堡選單按鈕；後台只留直接網址 /admin 進入) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* 桌機版會員功能 */}
            <div className="hidden sm:flex items-center gap-2">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={handleCloudSync}
                    disabled={isSyncing}
                    title="手動同步所有命盤檔案至雲端資料庫"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-violet-100 transition cursor-pointer"
                  >
                    {syncSuccess ? (
                      <>
                        <CloudCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">已同步</span>
                      </>
                    ) : (
                      <>
                        <CloudUpload className={`w-3.5 h-3.5 text-purple-400 ${isSyncing ? 'animate-bounce' : ''}`} />
                        <span>雲端同步</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white/5 rounded-full border border-white/10 text-xs">
                    <User className="w-3.5 h-3.5 text-purple-400" />
                    <span className="font-semibold text-slate-200">
                      {user.name}
                    </span>
                    <button
                      type="button"
                      onClick={logout}
                      title="登出帳號"
                      className="p-1 hover:text-rose-400 transition cursor-pointer ml-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-violet-200/70 border border-white/10 hidden md:inline">
                    訪客模式
                  </span>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true, 'login')}
                    className="px-4 py-1.5 bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 text-white font-bold text-xs rounded-full shadow-md shadow-fuchsia-500/30 transition cursor-pointer"
                  >
                    會員登入 / 註冊
                  </button>
                </div>
              )}
            </div>

            {/* 手機版漢堡選單按鈕 */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="sm:hidden p-2 rounded-2xl bg-white/5 border border-white/10 text-violet-100 hover:text-white transition cursor-pointer"
              aria-label="展開導航選單"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* 手機版下拉摺疊選單 (Hamburger Drawer) */}
        {isMobileMenuOpen && (
          <div className="sm:hidden bg-[#1d1238] border-b border-white/10 px-4 py-4 space-y-3 animate-fade-in shadow-2xl">
            {/* 會員狀態資訊 */}
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between text-xs">
              {user ? (
                <>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-400" />
                    <span className="font-bold text-white">{user.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-fuchsia-400/20 text-fuchsia-200">
                      {user.role === 'admin' ? '管理員' : 'VIP 會員'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="text-[11px] text-rose-400"
                    >
                      登出
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between w-full">
                  <span className="text-slate-400 text-[11px]">未登入（訪客模式）</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthModalOpen(true, 'login');
                      setIsMobileMenuOpen(false);
                    }}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-pink-500 to-violet-500 text-white rounded-full font-bold text-xs"
                  >
                    登入 / 註冊
                  </button>
                </div>
              )}
            </div>

            {/* 導航功能按鈕 */}
            <div className="space-y-1.5">
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition text-left ${
                      isActive
                        ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-md shadow-fuchsia-500/30'
                        : 'bg-white/5 text-violet-200/80 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 桌機版橫向 Tab 導航列 */}
        <div className="hidden sm:flex max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto gap-2 py-2 border-t border-white/10 no-scrollbar">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-md shadow-fuchsia-500/30'
                    : 'bg-white/5 text-violet-200/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* 主要內容容器 */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 w-full flex-1 space-y-6">
        {/* 全域金流與第三方登入狀態 Toast 提示 */}
        {toastNotification && (
          <div className="p-3.5 rounded-3xl bg-gradient-to-r from-emerald-400/15 via-[#241a45] to-fuchsia-400/15 border border-emerald-300/40 text-emerald-100 text-xs sm:text-sm flex items-center justify-between gap-3 shadow-xl animate-fade-in">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="font-medium">{toastNotification.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastNotification(null)}
              className="p-1 text-slate-400 hover:text-white rounded-lg transition cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 當前分析對象快速切換條 */}
        {activeProfile && (
          <div className="bg-white/[0.05] border border-white/10 rounded-3xl px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 text-xs shadow-[0_4px_24px_rgba(217,70,239,0.08)]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-white text-sm">{activeProfile.name}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  activeProfile.gender === 'female'
                    ? 'bg-rose-400/20 text-rose-200'
                    : 'bg-sky-400/20 text-sky-200'
                }`}
              >
                {activeProfile.gender === 'female' ? '女性' : '男性'}
              </span>
              <span className="text-slate-400">
                {activeProfile.birthDate} {activeProfile.birthTime}
              </span>
              <span className="text-slate-500 hidden sm:inline">|</span>
              <span className="text-slate-400 hidden sm:inline">{activeProfile.location.name}</span>

              {/* 切換選單 */}
              {profiles.length > 1 && (
                <select
                  value={activeProfile.id}
                  onChange={(e) => setActiveProfile(e.target.value)}
                  className="ml-1 sm:ml-2 bg-[#241a45] border border-white/15 text-pink-200 text-xs rounded-full px-3 py-1 focus:outline-none focus:border-pink-300"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      切換：{p.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {timeResult && (
              <div className="flex items-center gap-3 text-slate-400">
                <span className="hidden sm:inline" title="依你的出生地微調後的時間，讓盤更準">
                  真太陽時：<strong className="text-amber-300">{timeResult.trueSolarTimeOnly}</strong> (
                  {timeResult.solarHourBranch}時)
                </span>
                <span className="hidden md:inline">
                  占星 UTC：<strong className="text-indigo-300">{timeResult.utcTime.slice(11, 19)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('timeEngine')}
                  className="text-pink-300 hover:text-pink-200 transition flex items-center gap-0.5 cursor-pointer"
                >
                  <span>時差明細</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 1: 命盤全景儀表板 (Dashboard) */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* 三步引導：還沒有命盤時，先問問題 → 輸入生日 → 建盤（不再預設顯示別人的命盤） */}
            {!activeProfile && (
              <div className="bg-gradient-to-br from-fuchsia-400/15 via-[#241a45] to-amber-300/10 border border-fuchsia-300/30 rounded-3xl p-4 sm:p-6 shadow-lg">
                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                  <img
                    src="/mascots/lineup.webp"
                    alt="Omni-Astrology 五位吉祥物大集合"
                    className="w-40 sm:w-56 h-auto rounded-3xl shrink-0"
                  />
                  <div className="flex-1 w-full text-center sm:text-left">
                    <h2 className="text-lg sm:text-xl font-extrabold text-white">
                      先問一句，再看你的命盤
                    </h2>
                    <p className="text-xs sm:text-sm text-violet-200/70 mt-1 leading-relaxed">
                      30 秒建立你的命盤，免費先看結果，不用註冊。
                    </p>
                    {/* 步驟 1：你現在最想問什麼？ */}
                    <p className="text-xs font-bold text-pink-200 mt-4 mb-2">
                      ① 你現在最想問什麼？
                    </p>
                    <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                      {(Object.keys(QUESTION_INTENT_LABELS) as QuestionIntent[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setIntent(intent === key ? null : key)}
                          className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                            intent === key
                              ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-md shadow-fuchsia-500/30'
                              : 'bg-white/5 text-violet-200/80 hover:bg-white/10 border border-white/10'
                          }`}
                        >
                          {QUESTION_INTENT_LABELS[key]}
                        </button>
                      ))}
                    </div>
                    {intent && (
                      <p className="text-[11px] text-amber-200/90 mt-2 leading-relaxed">
                        選好了：你想問「{QUESTION_INTENT_LABELS[intent]}」——建好命盤後，第一句話會先回應這個問題。
                      </p>
                    )}
                    {/* 步驟 2：輸入生日 */}
                    <p className="text-xs font-bold text-pink-200 mt-4">
                      ② 輸入你的生日
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <ProfileForm />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-violet-200/60">還不想輸入？</span>
                  <button
                    type="button"
                    onClick={() => loadExampleProfile()}
                    className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition cursor-pointer"
                  >
                    先看範例命盤
                  </button>
                  <span className="text-[11px] text-violet-200/60">
                    （範例：1995-10-24 台北，點了才載入）
                  </span>
                </div>
              </div>
            )}

            {/* 步驟 3：個人化開場（有命盤時顯示，只用引擎已算出的真實數值組句） */}
            {activeProfile && openingLine && (
              <div className="bg-gradient-to-r from-fuchsia-400/15 via-[#241a45] to-amber-300/10 border border-fuchsia-300/30 rounded-3xl p-4 sm:p-5 shadow-lg">
                <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
                  {openingLine}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="text-[11px] text-violet-200/60">換個問題：</span>
                  {(Object.keys(QUESTION_INTENT_LABELS) as QuestionIntent[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setIntent(intent === key ? null : key)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                        intent === key
                          ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-md shadow-fuchsia-500/30'
                          : 'bg-white/5 text-violet-200/80 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      {QUESTION_INTENT_LABELS[key]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 五大服務獨立頁：各服務免費先測算，再引導完整報告 */}
            <div>
              <h2 className="text-base font-extrabold text-white mb-3 flex items-center gap-2"><span className="twinkle text-pink-300" aria-hidden="true">✦</span>五大免費測算服務<span className="twinkle text-amber-200" aria-hidden="true">✦</span></h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { href: '/ziwei', label: '紫微斗數', desc: '十二宮命盤・命宮主星', dot: 'from-violet-400 to-fuchsia-400' },
                  { href: '/bazi', label: '八字四柱', desc: '日主元神・五行力量', dot: 'from-emerald-300 to-teal-400' },
                  { href: '/astrology', label: '西洋占星', desc: '太陽月亮上升・行星', dot: 'from-sky-300 to-indigo-400' },
                  { href: '/tarot', label: '塔羅占卜', desc: '免註冊・單張 / 三張牌陣', dot: 'from-pink-400 to-rose-400' },
                  { href: '/life-number', label: '生命靈數', desc: '命運數・九宮格連線', dot: 'from-amber-300 to-orange-400' },
                ].map((s) => (
                  <Link
                    key={s.href}
                    href={s.href}
                    className="block bg-white/[0.05] border border-white/10 hover:border-pink-300/50 rounded-3xl p-4 transition group shadow-[0_4px_20px_rgba(217,70,239,0.06)] hover:shadow-[0_8px_28px_rgba(217,70,239,0.14)]"
                  >
                    <div className={`w-9 h-9 rounded-2xl bg-gradient-to-br ${s.dot} flex items-center justify-center text-white text-sm shadow-md mb-2.5`} aria-hidden="true">✦</div>
                    <div className="text-sm font-bold text-white group-hover:text-pink-200">{s.label}</div>
                    <p className="text-[11px] text-slate-400 mt-1">{s.desc}</p>
                    <span className="text-[11px] text-pink-300 font-semibold mt-2 inline-flex items-center gap-0.5">
                      免費測算 <ChevronRight className="w-3 h-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* 每日運勢＋周邊服務入口 */}
            <div>
              <h2 className="text-base font-extrabold text-white mb-3 flex items-center gap-2"><span className="twinkle text-amber-200" aria-hidden="true">✦</span>每日運勢與周邊服務<span className="twinkle text-pink-300" aria-hidden="true">✦</span></h2>
              <Link
                href="/daily"
                className="block bg-gradient-to-r from-amber-300/15 via-[#241a45] to-pink-400/15 border border-amber-300/30 hover:border-amber-300/60 rounded-3xl p-4 sm:p-5 transition group shadow-[0_4px_20px_rgba(251,191,36,0.08)] mb-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm sm:text-base font-extrabold text-white group-hover:text-amber-200">☀️ 每日運勢卡</div>
                    <p className="text-[11px] sm:text-xs text-slate-300 mt-1">輸入生日抽今日運勢：五維分數、幸運色、宜忌與本週三件小事，免費免登入，還能一鍵分享。</p>
                  </div>
                  <span className="text-xs text-amber-200 font-bold shrink-0 inline-flex items-center gap-0.5">抽今日運勢 <ChevronRight className="w-3.5 h-3.5" /></span>
                </div>
              </Link>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { href: '/dream', label: '周公解夢', desc: '夢見蛇、掉牙、前任是什麼意思？', dot: 'from-indigo-400 to-violet-400' },
                  { href: '/name', label: '姓名學五格', desc: '天格人格地格，一秒看名字能量', dot: 'from-rose-300 to-pink-400' },
                  { href: '/auspicious-days', label: '黃道吉日擇日', desc: '結婚、開業、搬家挑好日子', dot: 'from-amber-300 to-yellow-400' },
                  { href: '/fengshui', label: '風水方位', desc: '依出生年看你的吉方與佈置', dot: 'from-emerald-300 to-green-400' },
                  { href: '/tarot-diary', label: '塔羅日記', desc: '每日一牌，記錄心情與事件', dot: 'from-fuchsia-400 to-purple-400' },
                  { href: '/wishing-wall', label: '許願牆', desc: '掛上心願，實現了來還願', dot: 'from-sky-300 to-cyan-400' },
                  { href: '/synastry-invite', label: '合盤邀請', desc: '傳連結給對方，一起看配對', dot: 'from-pink-400 to-rose-400' },
                  { href: '/reports', label: '深度報告', desc: '流年・合盤・命名詳批即將推出', dot: 'from-violet-400 to-indigo-400' },
                ].map((s) => (
                  <Link
                    key={s.href}
                    href={s.href}
                    className="block bg-white/[0.05] border border-white/10 hover:border-pink-300/50 rounded-3xl p-4 transition group shadow-[0_4px_20px_rgba(217,70,239,0.06)] hover:shadow-[0_8px_28px_rgba(217,70,239,0.14)]"
                  >
                    <div className={`w-9 h-9 rounded-2xl bg-gradient-to-br ${s.dot} flex items-center justify-center text-white text-sm shadow-md mb-2.5`} aria-hidden="true">✦</div>
                    <div className="text-sm font-bold text-white group-hover:text-pink-200">{s.label}</div>
                    <p className="text-[11px] text-slate-400 mt-1">{s.desc}</p>
                    <span className="text-[11px] text-pink-300 font-semibold mt-2 inline-flex items-center gap-0.5">
                      免費使用 <ChevronRight className="w-3 h-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* 14 維度深度報告快捷指引橫幅 */}
            {fourteenDimensionsReport && activeProfile && (
              <div className="bg-gradient-to-r from-fuchsia-400/15 via-[#241a45] to-amber-300/10 border border-fuchsia-300/30 rounded-3xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-2xl bg-gradient-to-tr from-pink-400 to-violet-500 text-white font-bold text-xs shadow-md">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-white">
                      已生成【{activeProfile.name}】14 維度全景深度命理解析報告
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      包含 I/E 人格、命中正緣歲數、資產聚富、五行五臟食補與三年流年曲線
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('fourteenDimensions')}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-fuchsia-500/30 shrink-0"
                >
                  <span>立即檢閱 14 維度</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* 上部並排：紫微方盤與占星圓盤 (手機版自適應直列，桌機並排) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* 紫微斗數方盤 */}
              <div className="w-full overflow-x-auto">
                {ziweiChartData ? (
                  <ZiweiChart data={ziweiChartData} />
                ) : (
                  <div className="p-8 text-center bg-white/[0.04] rounded-3xl border border-white/10">
                    {activeProfile ? '計算紫微命盤中...' : '建立命盤後，這裡會顯示你的紫微方盤。'}
                  </div>
                )}
              </div>

              {/* 西洋占星圓盤 */}
              <div className="w-full overflow-x-auto">
                {westernChartData ? (
                  <AstrologyChart data={westernChartData} />
                ) : (
                  <div className="p-8 text-center bg-white/[0.04] rounded-3xl border border-white/10">
                    {activeProfile ? '計算西洋星盤中...' : '建立命盤後，這裡會顯示你的西洋星盤。'}
                  </div>
                )}
              </div>
            </div>

            {/* 下部條列：八字四柱與生命靈數 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {baziChartData && <BaziCard data={baziChartData} />}
              {numerologyChartData && <NumerologyCard data={numerologyChartData} />}
              {!activeProfile && (
                <div className="lg:col-span-2 p-6 text-center bg-white/[0.04] rounded-3xl border border-white/10 text-xs text-violet-200/60">
                  建立命盤後，這裡會顯示你的八字四柱與生命靈數。
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: 14 維度極致命盤報告 (FourteenDimensionsView) */}
        {activeTab === 'fourteenDimensions' && activeProfile && fourteenDimensionsReport && westernChartData && baziChartData && numerologyChartData && (
          <FourteenDimensionsView
            report={fourteenDimensionsReport}
            profileName={activeProfile.name}
            birthDate={activeProfile.birthDate}
            birthTime={activeProfile.birthTime}
            sunSign={westernChartData.sunSign}
            moonSign={westernChartData.moonSign}
            risingSign={westernChartData.risingSign}
            dayMaster={baziChartData.dayMaster}
            mingMajorStar={mingMajorStar}
            destinyNumber={numerologyChartData.destinyNumber}
          />
        )}

        {/* Tab: 神聖線上占卜 (會員專屬四大免費占卜：塔羅、民間擲杯、文鳥鳥卦、易經米卦) */}
        {activeTab === 'divination' && <DivinationView />}

        {/* Tab 3: 四合一深層解盤 (Interpretation - 商業四大維度) */}
        {activeTab === 'interpretation' && activeProfile && westernChartData && baziChartData && numerologyChartData && (
          <InterpretationView
            profileName={activeProfile.name}
            destinyNumber={numerologyChartData.destinyNumber}
            sunSign={westernChartData.sunSign}
            moonSign={westernChartData.moonSign}
            risingSign={westernChartData.risingSign}
            dayMaster={baziChartData.dayMaster}
            mingMajorStar={mingMajorStar}
          />
        )}

        {/* Tab 4: 人際關係雙人合盤 (Synastry) */}
        {activeTab === 'synastry' && <SynastryView />}

        {/* Tab 4: 時間與地理引擎 (Time & Geo Engine) */}
        {activeTab === 'timeEngine' && <TimeEngineCard />}

        {/* Tab 5: 個人檔案管理 (Profiles) */}
        {activeTab === 'profiles' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <ProfileForm />
            </div>
            <div className="lg:col-span-5">
              <ProfileList />
            </div>
          </div>
        )}
      </div>

      {/* 官方版權與法定公司資訊 SiteFooter (動態持久化) */}
      <SiteFooter />
    </main>
  );
}
