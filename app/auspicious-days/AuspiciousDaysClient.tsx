'use client';

/**
 * 擇日查詢（/auspicious-days）
 * 選事項與月份 → 列出該月「宜含該事項且忌不含」的日子，
 * 顯示國曆＋農曆＋星期＋宜忌摘要＋沖煞。資料來自 lunar-javascript，純前端計算，僅供參考。
 */
import React, { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { CalendarHeart, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import SiteFooter from '@/components/SiteFooter';
import {
  AUSPICIOUS_EVENTS,
  listMonthDays,
  type DayInfo,
} from '@/lib/auspiciousDays';

const NAV = [
  { href: '/dream', label: '解夢' },
  { href: '/name', label: '姓名學' },
  { href: '/auspicious-days', label: '擇日' },
  { href: '/ziwei', label: '紫微斗數' },
  { href: '/tarot', label: '塔羅占卜' },
];

function DayCard({ info, highlight }: { info: DayInfo; highlight?: boolean }) {
  return (
    <article
      className={`rounded-[1.75rem] border p-5 space-y-3 ${
        highlight
          ? 'bg-pink-400/12 border-pink-300/45 shadow-[0_8px_36px_rgba(244,114,182,0.16)]'
          : 'bg-white/[0.05] border-white/10'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-2xl font-extrabold text-white">
            {info.month} 月 {info.day} 日
            <span className={`ml-2 text-base ${info.isWeekend ? 'text-pink-300' : 'text-violet-200/70'}`}>
              星期{info.weekday}
            </span>
          </p>
          <p className="text-sm text-violet-200/70 mt-0.5">
            農曆{info.lunarLabel}・{info.ganZhi}日
          </p>
        </div>
        {info.isWeekend && (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-pink-400/20 text-pink-200 border border-pink-300/30 shrink-0">
            假日
          </span>
        )}
      </div>
      {info.matchedTerms.length > 0 && (
        <p className="text-sm font-bold text-emerald-300">
          ✓ 宜{info.matchedTerms.join('、')}
        </p>
      )}
      <div className="text-sm leading-relaxed space-y-1.5">
        <p>
          <span className="font-bold text-emerald-300">宜：</span>
          <span className="text-violet-100/85">{info.yi.join('、') || '無'}</span>
        </p>
        <p>
          <span className="font-bold text-rose-300">忌：</span>
          <span className="text-violet-100/85">{info.ji.join('、') || '無'}</span>
        </p>
        <p className="text-violet-200/70">
          沖{info.chong}・煞{info.sha}
          {info.jiShen.length > 0 && (
            <span className="text-amber-200/90">・吉神：{info.jiShen.slice(0, 4).join('、')}</span>
          )}
        </p>
      </div>
    </article>
  );
}

const subscribeNoop = () => () => {};
const clientToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}`;
};
const serverToday = () => '';

export default function AuspiciousDaysClient() {
  const [eventKey, setEventKey] = useState('marriage');
  const [picked, setPicked] = useState<{ year: number; month: number } | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [onlyWeekend, setOnlyWeekend] = useState(false);

  // 以 useSyncExternalStore 取得瀏覽器當下年月，避免 SSR／hydration 日期不一致
  const todayKey = useSyncExternalStore(subscribeNoop, clientToday, serverToday);
  const mounted = todayKey !== '';
  const [todayYear, todayMonth] = mounted
    ? todayKey.split('-').map(Number)
    : [2026, 12];
  const year = picked?.year ?? todayYear;
  const month = picked?.month ?? todayMonth;
  const setYear = (y: number) => setPicked({ year: y, month });
  const setMonth = (m: number) => setPicked({ year, month: m });

  const event = AUSPICIOUS_EVENTS.find((e) => e.key === eventKey) ?? AUSPICIOUS_EVENTS[0];
  const days = useMemo(
    () => (mounted ? listMonthDays(year, month, event) : []),
    [mounted, year, month, event],
  );
  const matched = days.filter((d) => d.matched && (!onlyWeekend || d.isWeekend));
  const shown = showAll ? days : matched;

  const shiftMonth = (delta: number) => {
    const next = new Date(year, month - 1 + delta, 1);
    setPicked({ year: next.getFullYear(), month: next.getMonth() + 1 });
  };

  const years = Array.from({ length: 11 }, (_, i) => year - 2 + i);

  return (
    <main className="min-h-screen dream-bg text-[#f6f1fb] flex flex-col">
      <header className="border-b border-white/10 bg-[#1d1238]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-pink-400 via-fuchsia-500 to-violet-500 flex items-center justify-center shadow-lg shadow-fuchsia-500/30">
              <Sparkles className="w-5 h-5 text-white" />
            </span>
            <span className="font-extrabold text-sm sm:text-base bg-gradient-to-r from-pink-200 via-violet-200 to-amber-100 bg-clip-text text-transparent">
              Omni-Astrology
            </span>
          </Link>
          <nav className="flex items-center gap-1 overflow-x-auto" aria-label="周邊服務">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.href === '/auspicious-days' ? 'page' : undefined}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  item.href === '/auspicious-days'
                    ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-md shadow-fuchsia-500/30'
                    : 'bg-white/5 text-violet-200/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 w-full flex-1 space-y-6">
        <div className="flex items-start gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascots/divination-rice.webp"
            alt="擇日豐收吉祥物"
            className="w-20 sm:w-24 h-auto rounded-3xl shrink-0"
          />
          <div className="space-y-2 min-w-0">
            <p className="text-xs text-pink-300 font-semibold">
              <Link href="/" className="hover:text-pink-200">首頁</Link>
              <span className="text-violet-200/50"> / 擇日</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-pink-200 via-violet-200 to-amber-100 bg-clip-text text-transparent">
              黃道吉日・擇日查詢
            </h1>
            <p className="text-sm text-violet-200/70 leading-relaxed max-w-2xl">
              結婚、開業、搬家、動土……選好事項與月份，馬上列出該月宜辦此事的好日子，
              附農曆、宜忌與沖煞，挑日子不再翻農民曆翻到眼花。
            </p>
            <p className="text-xs text-emerald-300 font-semibold">✓ 免費查詢，不用註冊、不用登入</p>
          </div>
        </div>

        <section className="bg-white/[0.05] border border-white/10 rounded-[2rem] p-5 sm:p-7 space-y-5 shadow-[0_8px_40px_rgba(251,191,36,0.08)]">
          <div>
            <h2 className="text-sm font-extrabold text-white mb-2.5 flex items-center gap-1.5">
              <CalendarHeart className="w-4 h-4 text-pink-300" /> 想辦什麼事？
            </h2>
            <div className="flex flex-wrap gap-2">
              {AUSPICIOUS_EVENTS.map((e) => (
                <button
                  key={e.key}
                  type="button"
                  aria-pressed={eventKey === e.key}
                  onClick={() => setEventKey(e.key)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition cursor-pointer ${
                    eventKey === e.key
                      ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-md shadow-fuchsia-500/30'
                      : 'bg-white/5 text-violet-200/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {e.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-violet-200/55 mt-2">{event.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="上一個月"
              className="w-10 h-10 rounded-full bg-white/5 text-violet-200 hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              aria-label="年份"
              className="bg-[#241a45] border border-white/15 text-pink-200 text-sm font-semibold rounded-full px-4 py-2.5 focus:outline-none focus:border-pink-300 cursor-pointer"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y} 年</option>
              ))}
            </select>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              aria-label="月份"
              className="bg-[#241a45] border border-white/15 text-pink-200 text-sm font-semibold rounded-full px-4 py-2.5 focus:outline-none focus:border-pink-300 cursor-pointer"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>{m} 月</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="下一個月"
              className="w-10 h-10 rounded-full bg-white/5 text-violet-200 hover:bg-white/10 flex items-center justify-center transition cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <label className="inline-flex items-center gap-2 text-sm text-violet-200/80 ml-1 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyWeekend}
                onChange={(e) => setOnlyWeekend(e.target.checked)}
                className="accent-pink-500 w-4 h-4"
              />
              只看週末
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-violet-200/80 cursor-pointer">
              <input
                type="checkbox"
                checked={showAll}
                onChange={(e) => setShowAll(e.target.checked)}
                className="accent-pink-500 w-4 h-4"
              />
              顯示整月每一天
            </label>
          </div>
        </section>

        <section aria-label="吉日列表" className="space-y-4">
          <h2 className="text-lg font-extrabold text-white">
            {year} 年 {month} 月・{event.label}
            <span className="ml-2 text-sm font-semibold text-emerald-300">
              {mounted ? `共 ${matched.length} 個好日子` : '載入中…'}
            </span>
          </h2>
          {mounted && shown.length === 0 && (
            <p className="text-sm text-violet-200/65 bg-white/[0.04] border border-white/10 rounded-3xl p-5 leading-relaxed">
              這個月沒有符合「{event.label}」的日子{onlyWeekend ? '（週末）' : ''}，
              可以換下一個月看看，或取消「只看週末」。好事多磨，值得等一個好日子。
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shown.map((info) => (
              <DayCard key={`${info.year}-${info.month}-${info.day}`} info={info} highlight={info.matched} />
            ))}
          </div>
        </section>

        <p className="text-xs text-violet-200/50 leading-relaxed bg-white/[0.03] border border-white/10 rounded-3xl p-4">
          擇日依傳統農民曆宜忌推算（宜含該事項且忌不含），僅供參考。
          實際安排請同時考量家人時間、場地與天氣，並留意沖煞生肖是否與當事人相沖；
          重要日子建議再請專業老師依雙方八字細看。祝你好事成雙、吉日成行。
        </p>
      </div>
      <SiteFooter />
    </main>
  );
}
