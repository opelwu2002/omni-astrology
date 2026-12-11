'use client';

/**
 * 獨立服務頁共用殼層（ServicePage）
 * 流程：免註冊先看免費測算（命盤 / 靈數 / 塔羅抽牌）→ 再引導到首頁完整報告。
 * 測算本身全部走 useChartData（與首頁同一套引擎），這裡只負責呈現與引導，
 * 不改收費金額、不編造價格、不新增任何付費牆。
 */
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, ChevronRight, RefreshCw } from 'lucide-react';
import { useChartData } from '@/hooks/useChartData';
import ProfileForm from '@/components/ProfileForm';
import SiteFooter from '@/components/SiteFooter';
import AstrologyChart from '@/components/charts/AstrologyChart';
import ZiweiChart from '@/components/charts/ZiweiChart';
import BaziCard from '@/components/charts/BaziCard';
import NumerologyCard from '@/components/charts/NumerologyCard';
import TarotModule from '@/components/divination/TarotModule';

export type ServiceKey = 'ziwei' | 'bazi' | 'astrology' | 'tarot' | 'life-number';

const SERVICES: Record<
  ServiceKey,
  { href: string; label: string; short: string; tagline: string; intro: string }
> = {
  ziwei: {
    href: '/ziwei',
    label: '紫微斗數',
    short: '紫微',
    tagline: '十二宮命盤・十四主星・四化',
    intro: '輸入出生年月日時，免費排一張屬於你的紫微斗數方盤：命宮主星、十二宮位與五行局即時運算，免註冊直接看。',
  },
  bazi: {
    href: '/bazi',
    label: '八字四柱',
    short: '八字',
    tagline: '四柱干支・十神・五行力量',
    intro: '以真太陽時校準出生時刻，免費排八字四柱：日主元神、五行力量與出生節氣即時運算，免註冊直接看。',
  },
  astrology: {
    href: '/astrology',
    label: '西洋占星',
    short: '占星',
    tagline: '太陽月亮上升・十大行星・宮位相位',
    intro: '以 UTC 精確天文曆免費排西洋占星圓盤：太陽、月亮、上升星座與十大行星落點即時運算，免註冊直接看。',
  },
  tarot: {
    href: '/tarot',
    label: '塔羅占卜',
    short: '塔羅',
    tagline: '大阿爾克那 22 張・單張 / 三張牌陣',
    intro: '不用註冊、不用登入，免費抽一張今日塔羅啟示，或三張時間之流看過去、現在、未來。抽完再決定要不要看完整解盤。',
  },
  'life-number': {
    href: '/life-number',
    label: '生命靈數',
    short: '靈數',
    tagline: '命運數・九宮格・連線',
    intro: '輸入出生年月日，免費算生命靈數：命運數與畢達哥拉斯九宮格連線即時運算，免註冊直接看。',
  },
};

const SERVICE_ORDER: ServiceKey[] = ['ziwei', 'bazi', 'astrology', 'tarot', 'life-number'];

export default function ServicePage({ service }: { service: ServiceKey }) {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const {
    profiles,
    activeProfile,
    setActiveProfile,
    timeResult,
    westernChartData,
    baziChartData,
    ziweiChartData,
    numerologyChartData,
    mingMajorStar,
  } = useChartData();

  const config = SERVICES[service];
  const todayLabel = new Date().toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  // 今日免費速覽：只呈現既有引擎已算出的關鍵指標，不新增任何運勢斷言。
  const snapshot: { label: string; value: string }[] = [];
  if (service === 'astrology' && westernChartData) {
    snapshot.push(
      { label: '太陽星座', value: westernChartData.sunSign },
      { label: '月亮星座', value: westernChartData.moonSign },
      { label: '上升星座', value: westernChartData.risingSign },
    );
  }
  if (service === 'ziwei' && ziweiChartData) {
    snapshot.push(
      { label: '命宮主星', value: mingMajorStar },
      { label: '五行局', value: ziweiChartData.fiveElementsBureau },
    );
  }
  if (service === 'bazi' && baziChartData) {
    snapshot.push(
      { label: '日主', value: `${baziChartData.dayMaster} ${baziChartData.dayMasterElement}` },
      { label: '出生節氣', value: baziChartData.solarTerm },
    );
  }
  if (service === 'life-number' && numerologyChartData) {
    snapshot.push({ label: '命運數', value: String(numerologyChartData.destinyNumber) });
  }

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
        <div className="max-w-7xl mx-auto px-6 py-12 w-full flex-1 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-600/20 text-purple-400 flex items-center justify-center border border-purple-500/30 animate-spin">
            <RefreshCw className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-300">正在載入{config.label}測算...</p>
        </div>
        <SiteFooter />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-100 flex flex-col justify-between">
      {/* 頂部導航：回首頁＋五大服務互連 */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-amber-500 flex items-center justify-center shadow-lg shadow-purple-600/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-sm sm:text-base bg-gradient-to-r from-purple-300 via-pink-200 to-amber-300 bg-clip-text text-transparent">
                Omni-Astrology
              </span>
              <span className="text-[11px] text-slate-400 hidden sm:block">西洋占星 × 紫微斗數 × 八字四柱 × 生命靈數</span>
            </div>
          </Link>
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar" aria-label="命理服務">
            {SERVICE_ORDER.map((key) => (
              <Link
                key={key}
                href={SERVICES[key].href}
                aria-current={key === service ? 'page' : undefined}
                className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  key === service
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-900/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                {SERVICES[key].label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 w-full flex-1 space-y-6">
        {/* 服務標題 */}
        <div className="space-y-2">
          <p className="text-xs text-purple-300 font-semibold">
            <Link href="/" className="hover:text-purple-200">首頁</Link>
            <span className="text-slate-500"> / {config.label}</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {config.label}免費測算
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            {config.intro}
          </p>
          <p className="text-xs text-emerald-300 font-semibold">
            ✓ 免費先看結果，不用註冊、不用登入
          </p>
        </div>

        {/* 當前分析對象（命盤類服務） */}
        {service !== 'tarot' && activeProfile && (
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-white text-sm">{activeProfile.name}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                  activeProfile.gender === 'female'
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-blue-500/20 text-blue-300'
                }`}
              >
                {activeProfile.gender === 'female' ? '坤造' : '乾造'}
              </span>
              <span className="text-slate-400">
                {activeProfile.birthDate} {activeProfile.birthTime}
              </span>
              <span className="text-slate-500 hidden sm:inline">|</span>
              <span className="text-slate-400 hidden sm:inline">{activeProfile.location.name}</span>
              {profiles.length > 1 && (
                <select
                  value={activeProfile.id}
                  onChange={(e) => setActiveProfile(e.target.value)}
                  className="ml-1 bg-slate-950 border border-slate-700 text-purple-300 text-xs rounded-md px-2 py-1 focus:outline-none"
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
              <span className="text-slate-400">
                真太陽時：
                <strong className="text-amber-300">{timeResult.trueSolarTimeOnly}</strong>
                （{timeResult.solarHourBranch}時）
              </span>
            )}
          </div>
        )}

        {/* 今日免費速覽（命盤類服務：既有引擎已算出的關鍵指標） */}
        {service !== 'tarot' && snapshot.length > 0 && (
          <div className="bg-gradient-to-r from-purple-950/60 via-slate-900 to-amber-950/40 border border-purple-500/40 rounded-2xl p-4 shadow-lg">
            <h2 className="text-sm font-bold text-white">今日免費速覽 · {todayLabel}</h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              以下為依你的出生資料即時運算的關鍵指標，免費提供、無需註冊。
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {snapshot.map((item) => (
                <span
                  key={item.label}
                  className="px-3 py-1.5 rounded-full bg-slate-950/70 border border-slate-700 text-xs"
                >
                  <span className="text-slate-400">{item.label}：</span>
                  <strong className="text-amber-300">{item.value}</strong>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 測算本體（與首頁同一組件、同一引擎） */}
        <div>
          {service === 'ziwei' &&
            (ziweiChartData ? (
              <ZiweiChart data={ziweiChartData} />
            ) : (
              <div className="p-8 text-center bg-slate-900 rounded-xl border border-slate-800">計算紫微命盤中...</div>
            ))}
          {service === 'bazi' &&
            (baziChartData ? (
              <BaziCard data={baziChartData} />
            ) : (
              <div className="p-8 text-center bg-slate-900 rounded-xl border border-slate-800">計算八字命盤中...</div>
            ))}
          {service === 'astrology' &&
            (westernChartData ? (
              <AstrologyChart data={westernChartData} />
            ) : (
              <div className="p-8 text-center bg-slate-900 rounded-xl border border-slate-800">計算西洋星盤中...</div>
            ))}
          {service === 'life-number' &&
            (numerologyChartData ? (
              <NumerologyCard data={numerologyChartData} />
            ) : (
              <div className="p-8 text-center bg-slate-900 rounded-xl border border-slate-800">計算生命靈數中...</div>
            ))}
          {service === 'tarot' && <TarotModule />}
        </div>

        {/* 換一組出生資料（命盤類服務） */}
        {service !== 'tarot' && (
          <details className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4">
            <summary className="text-sm font-bold text-white cursor-pointer">
              不是你的命盤？換一組出生資料重新測算
            </summary>
            <div className="mt-4">
              <ProfileForm />
            </div>
          </details>
        )}

        {/* 免費 → 完整報告引導（不改收費、不寫價格） */}
        <div className="bg-gradient-to-r from-purple-950/60 via-slate-900 to-amber-950/40 border border-purple-500/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white">
              {service === 'tarot'
                ? '抽完牌，想看更深的解讀嗎？'
                : '免費測算看完了，想看完整報告嗎？'}
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              回首頁可看 14 維度全景命盤報告與四合一深層解盤，第一層解讀免費；更深層的報告再依站內既有流程解鎖。
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
            <Link
              href="/?tab=fourteenDimensions"
              className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-purple-900/30"
            >
              <span>看 14 維度全景報告</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/?tab=interpretation"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <span>四合一深層解盤</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 其他服務互連 */}
        <div>
          <h2 className="text-sm font-bold text-white mb-3">其他免費測算</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {SERVICE_ORDER.filter((key) => key !== service).map((key) => (
              <Link
                key={key}
                href={SERVICES[key].href}
                className="block bg-slate-900/80 border border-slate-800 hover:border-purple-500/60 rounded-2xl p-4 transition group"
              >
                <div className="text-sm font-bold text-white group-hover:text-purple-200">
                  {SERVICES[key].label}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{SERVICES[key].tagline}</p>
                <span className="text-[11px] text-purple-400 font-semibold mt-2 inline-flex items-center gap-0.5">
                  免費測算 <ChevronRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}
