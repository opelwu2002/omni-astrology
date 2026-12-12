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
import DeepReadingPanel from '@/components/DeepReadingPanel';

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

// 各服務吉祥物：紫微頁放紫微小星星、塔羅頁放塔羅貓頭鷹
const SERVICE_MASCOT: Partial<Record<ServiceKey, { src: string; alt: string }>> = {
  ziwei: { src: '/mascots/star-spirit.webp', alt: '紫微小星星吉祥物' },
  tarot: { src: '/mascots/tarot-owl.webp', alt: '塔羅貓頭鷹吉祥物' },
};

// 十二星座吉祥物（依太陽星座的象系）：火象 牡羊／獅子／射手、
// 土象 金牛／處女／摩羯、風象 雙子／天秤／水瓶、水象 巨蟹／天蠍／雙魚。
// 太陽星座取自既有西洋占星引擎結果，不自行重算；
// 尚無星座資料（還沒建盤）時顯示火象圖，不顯示錯誤。
const ZODIAC_ELEMENT_MASCOT: Record<'fire' | 'earth' | 'air' | 'water', { src: string; alt: string }> = {
  fire: { src: '/mascots/zodiac-fire.webp', alt: '火象星座吉祥物（牡羊、獅子、射手）' },
  earth: { src: '/mascots/zodiac-earth.webp', alt: '土象星座吉祥物（金牛、處女、摩羯）' },
  air: { src: '/mascots/zodiac-air.webp', alt: '風象星座吉祥物（雙子、天秤、水瓶）' },
  water: { src: '/mascots/zodiac-water.webp', alt: '水象星座吉祥物（巨蟹、天蠍、雙魚）' },
};

function zodiacElementOf(sunSign: string | undefined): 'fire' | 'earth' | 'air' | 'water' {
  const sign = (sunSign || '').replace('座', '');
  if (['牡羊', '獅子', '射手'].includes(sign)) return 'fire';
  if (['金牛', '處女', '摩羯'].includes(sign)) return 'earth';
  if (['雙子', '天秤', '水瓶'].includes(sign)) return 'air';
  if (['巨蟹', '天蠍', '雙魚'].includes(sign)) return 'water';
  return 'fire';
}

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

  // 本頁吉祥物：占星頁依太陽星座象系，其餘服務用固定吉祥物
  const headerMascot =
    service === 'astrology'
      ? ZODIAC_ELEMENT_MASCOT[zodiacElementOf(westernChartData?.sunSign)]
      : SERVICE_MASCOT[service];

  if (!isMounted) {
    return (
      <div className="min-h-screen dream-bg text-[#f6f1fb] flex flex-col justify-between">
        <div className="max-w-7xl mx-auto px-6 py-12 w-full flex-1 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 rounded-3xl bg-fuchsia-400/15 text-pink-300 flex items-center justify-center border border-fuchsia-300/30 animate-spin">
            <RefreshCw className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-violet-100">正在載入{config.label}測算...</p>
        </div>
        <SiteFooter />
      </div>
    );
  }

  return (
    <main className="min-h-screen dream-bg text-[#f6f1fb] flex flex-col justify-between">
      {/* 頂部導航：回首頁＋五大服務互連 */}
      <header className="border-b border-white/10 bg-[#1d1238]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-pink-400 via-fuchsia-500 to-violet-500 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-sm sm:text-base bg-gradient-to-r from-pink-200 via-violet-200 to-amber-100 bg-clip-text text-transparent">
                Omni-Astrology
              </span>
              <span className="text-[11px] text-violet-200/60 hidden sm:block">西洋占星 × 紫微斗數 × 八字四柱 × 生命靈數</span>
            </div>
          </Link>
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar" aria-label="命理服務">
            {SERVICE_ORDER.map((key) => (
              <Link
                key={key}
                href={SERVICES[key].href}
                aria-current={key === service ? 'page' : undefined}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  key === service
                    ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-md shadow-fuchsia-500/30'
                    : 'bg-white/5 text-violet-200/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {SERVICES[key].label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 w-full flex-1 space-y-6">
        {/* 服務標題（含吉祥物） */}
        <div className="flex items-start gap-3 sm:gap-4">
          {headerMascot && (
            <img
              src={headerMascot.src}
              alt={headerMascot.alt}
              className="w-20 sm:w-24 h-auto rounded-3xl shrink-0"
            />
          )}
          <div className="space-y-2 min-w-0">
            <p className="text-xs text-pink-300 font-semibold">
              <Link href="/" className="hover:text-pink-200">首頁</Link>
              <span className="text-violet-200/50"> / {config.label}</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-pink-200 via-violet-200 to-amber-100 bg-clip-text text-transparent">
              {config.label}免費測算
            </h1>
            <p className="text-sm text-violet-200/70 max-w-2xl leading-relaxed">
              {config.intro}
            </p>
            <p className="text-xs text-emerald-300 font-semibold">
              ✓ 免費先看結果，不用註冊、不用登入
            </p>
            {service === 'astrology' && westernChartData && westernChartData.sunSign !== '未知' && (
              <p className="text-xs text-amber-200/90">
                你的太陽星座是{westernChartData.sunSign}，上面是你的象系吉祥物。
              </p>
            )}
          </div>
        </div>

        {/* 當前分析對象（命盤類服務） */}
        {service !== 'tarot' && activeProfile && (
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
              {profiles.length > 1 && (
                <select
                  value={activeProfile.id}
                  onChange={(e) => setActiveProfile(e.target.value)}
                  className="ml-1 bg-[#241a45] border border-white/15 text-pink-200 text-xs rounded-full px-3 py-1 focus:outline-none focus:border-pink-300"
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
              <span className="text-slate-400" title="依你的出生地微調後的時間，讓盤更準">
                真太陽時：
                <strong className="text-amber-300">{timeResult.trueSolarTimeOnly}</strong>
                （{timeResult.solarHourBranch}時）
              </span>
            )}
          </div>
        )}

        {/* 今日免費速覽（命盤類服務：既有引擎已算出的關鍵指標） */}
        {service !== 'tarot' && snapshot.length > 0 && (
          <div className="bg-gradient-to-r from-fuchsia-400/15 via-[#241a45] to-amber-300/10 border border-fuchsia-300/30 rounded-3xl p-4 sm:p-5 shadow-lg">
            <h2 className="text-sm font-bold text-white">今日免費速覽 · {todayLabel}</h2>
            <p className="text-[11px] text-violet-200/60 mt-0.5">
              以下為依你的出生資料即時運算的關鍵指標，免費提供、無需註冊。
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {snapshot.map((item) => (
                <span
                  key={item.label}
                  className="px-3 py-1.5 rounded-full bg-[#17102e]/80 border border-white/15 text-xs"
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
              <div className="p-8 text-center bg-white/[0.04] rounded-3xl border border-white/10">
                {activeProfile ? '計算紫微命盤中...' : '還沒有你的命盤——在下方輸入出生資料，免費排一張屬於你的盤。'}
              </div>
            ))}
          {service === 'bazi' &&
            (baziChartData ? (
              <BaziCard data={baziChartData} />
            ) : (
              <div className="p-8 text-center bg-white/[0.04] rounded-3xl border border-white/10">
                {activeProfile ? '計算八字命盤中...' : '還沒有你的命盤——在下方輸入出生資料，免費排一張屬於你的盤。'}
              </div>
            ))}
          {service === 'astrology' &&
            (westernChartData ? (
              <AstrologyChart data={westernChartData} />
            ) : (
              <div className="p-8 text-center bg-white/[0.04] rounded-3xl border border-white/10">
                {activeProfile ? '計算西洋星盤中...' : '還沒有你的命盤——在下方輸入出生資料，免費排一張屬於你的盤。'}
              </div>
            ))}
          {service === 'life-number' &&
            (numerologyChartData ? (
              <NumerologyCard data={numerologyChartData} />
            ) : (
              <div className="p-8 text-center bg-white/[0.04] rounded-3xl border border-white/10">
                {activeProfile ? '計算生命靈數中...' : '還沒有你的命盤——在下方輸入出生資料，免費算你的生命靈數。'}
              </div>
            ))}
          {service === 'tarot' && <TarotModule />}
        </div>

        {/* 深度解讀：引用命盤細節＋依所選問題給重點與行動建議（免費） */}
        <DeepReadingPanel
          service={service}
          ziwei={ziweiChartData}
          bazi={baziChartData}
          western={westernChartData}
          numerology={numerologyChartData}
          gender={activeProfile?.gender ?? null}
        />

        {/* 換一組出生資料（命盤類服務）；還沒有命盤時預設展開，直接輸入即可測算 */}
        {service !== 'tarot' && (
          <details
            className="bg-white/[0.05] border border-white/10 rounded-3xl p-4 sm:p-5"
            open={!activeProfile}
          >
            <summary className="text-sm font-bold text-white cursor-pointer">
              {activeProfile
                ? '不是你的命盤？換一組出生資料重新測算'
                : '還沒有你的命盤？輸入出生資料開始測算'}
            </summary>
            <div className="mt-4">
              <ProfileForm />
            </div>
          </details>
        )}

        {/* 免費 → 完整報告引導（不改收費、不寫價格） */}
        <div className="bg-gradient-to-r from-fuchsia-400/15 via-[#241a45] to-amber-300/10 border border-fuchsia-300/30 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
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
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-fuchsia-500/30"
            >
              <span>看 14 維度全景報告</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/?tab=interpretation"
              className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <span>四合一深層解盤</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 其他服務互連 */}
        <div>
          <h2 className="text-base font-extrabold text-white mb-3 flex items-center gap-2"><span className="twinkle text-pink-300" aria-hidden="true">✦</span>其他免費測算<span className="twinkle text-amber-200" aria-hidden="true">✦</span></h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {SERVICE_ORDER.filter((key) => key !== service).map((key) => (
              <Link
                key={key}
                href={SERVICES[key].href}
                className="block bg-white/[0.05] border border-white/10 hover:border-pink-300/50 rounded-3xl p-4 transition group shadow-[0_4px_20px_rgba(217,70,239,0.06)] hover:shadow-[0_8px_28px_rgba(217,70,239,0.14)]"
              >
                <div className="text-sm font-bold text-white group-hover:text-pink-200">
                  {SERVICES[key].label}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{SERVICES[key].tagline}</p>
                <span className="text-[11px] text-pink-300 font-semibold mt-2 inline-flex items-center gap-0.5">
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
