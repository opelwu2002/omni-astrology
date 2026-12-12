'use client';

/**
 * 每日運勢頁（/daily）
 * - 輸入生日（或自動帶入既有命盤檔案的生日）→ 依生日＋日期種子
 *   產生個人化每日運勢，同一人同一天固定、隔天不同。免登入。
 * - 本週三件小事可勾選，勾選狀態存 localStorage（依生日＋週別）。
 * - 節氣／農曆／月相由 lib/dailyFortune 以 lunar-javascript 計算。
 * - 每日運勢卡可用 ShareCard 下載圖片／複製文字／Web Share 分享。
 */
import { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Heart,
  Briefcase,
  Coins,
  Activity,
  Sun,
  Moon,
  Leaf,
  CheckCircle2,
  Circle,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import SiteFooter from '@/components/SiteFooter';
import ShareCard from '@/components/ShareCard';
import { useProfileStore } from '@/store/useProfileStore';
import {
  buildCalendarInfo,
  buildDailyFortune,
  buildWeeklyTasks,
  toDateKey,
  toWeekKey,
} from '@/lib/dailyFortune';

const BIRTHDATE_STORAGE_KEY = 'omni-daily-birthdate';

const SCORE_ROWS = [
  { key: 'overall', label: '整體', icon: Sparkles, bar: 'from-pink-400 to-fuchsia-400' },
  { key: 'love', label: '感情', icon: Heart, bar: 'from-rose-400 to-pink-400' },
  { key: 'career', label: '事業', icon: Briefcase, bar: 'from-violet-400 to-purple-400' },
  { key: 'wealth', label: '財運', icon: Coins, bar: 'from-amber-300 to-yellow-400' },
  { key: 'health', label: '健康', icon: Activity, bar: 'from-emerald-300 to-teal-400' },
] as const;

const emptySubscribe = () => () => {};

export default function DailyPageClient() {
  // SSR 先顯示載入殼，掛載後才讀 localStorage／命盤檔案（比照 ServicePage）
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  // null = 使用者尚未在每日頁改過生日，改用命盤檔案或上次輸入值
  const [birthDateOverride, setBirthDateOverride] = useState<string | null>(null);
  const [checkedOverride, setCheckedOverride] = useState<{
    key: string;
    ids: string[];
  } | null>(null);

  const profiles = useProfileStore((state) => state.profiles);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);

  const today = useMemo(() => new Date(), []);
  const todayLabel = today.toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  // 初始生日：優先帶入既有命盤檔案，其次上次在每日頁輸入的生日
  const savedBirthDate = useMemo(() => {
    if (!isMounted) return '';
    try {
      return localStorage.getItem(BIRTHDATE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  }, [isMounted]);
  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) || profiles[0] || null;
  const birthDate =
    birthDateOverride ?? activeProfile?.birthDate ?? savedBirthDate;

  const isValidBirthDate = /^\d{4}-\d{2}-\d{2}$/.test(birthDate);

  const fortune = useMemo(
    () => (isValidBirthDate ? buildDailyFortune(birthDate, today) : null),
    [birthDate, isValidBirthDate, today],
  );
  const weeklyTasks = useMemo(
    () => (isValidBirthDate ? buildWeeklyTasks(birthDate, today) : []),
    [birthDate, isValidBirthDate, today],
  );
  const calendar = useMemo(() => buildCalendarInfo(today), [today]);

  const tasksStorageKey = isValidBirthDate
    ? `omni-weekly-tasks-${birthDate}-${toWeekKey(today)}`
    : null;

  // 本週勾選狀態：優先用本次操作結果，否則讀 localStorage 保存值
  const savedCheckedTasks = useMemo<string[]>(() => {
    if (!isMounted || !tasksStorageKey) return [];
    try {
      const saved = localStorage.getItem(tasksStorageKey);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  }, [isMounted, tasksStorageKey]);
  const checkedTasks =
    checkedOverride && checkedOverride.key === tasksStorageKey
      ? checkedOverride.ids
      : savedCheckedTasks;

  const handleBirthDateChange = (value: string) => {
    setBirthDateOverride(value);
    try {
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        localStorage.setItem(BIRTHDATE_STORAGE_KEY, value);
      }
    } catch {
      // 忽略
    }
  };

  const toggleTask = (taskId: string) => {
    if (!tasksStorageKey) return;
    const next = checkedTasks.includes(taskId)
      ? checkedTasks.filter((id) => id !== taskId)
      : [...checkedTasks, taskId];
    setCheckedOverride({ key: tasksStorageKey, ids: next });
    try {
      localStorage.setItem(tasksStorageKey, JSON.stringify(next));
    } catch {
      // 忽略
    }
  };

  if (!isMounted) {
    return (
      <div className="min-h-screen dream-bg text-[#f6f1fb] flex flex-col justify-between">
        <div className="max-w-7xl mx-auto px-6 py-12 w-full flex-1 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 rounded-3xl bg-fuchsia-400/15 text-pink-300 flex items-center justify-center border border-fuchsia-300/30 animate-spin">
            <RefreshCw className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-violet-100">正在準備你的每日運勢卡...</p>
        </div>
        <SiteFooter />
      </div>
    );
  }

  return (
    <main className="min-h-screen dream-bg text-[#f6f1fb] flex flex-col justify-between">
      {/* 頂部導航：回首頁＋免費測算互連 */}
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
              <span className="text-[11px] text-violet-200/60 hidden sm:block">
                西洋占星 × 紫微斗數 × 八字四柱 × 生命靈數
              </span>
            </div>
          </Link>
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar" aria-label="命理服務">
            <Link
              href="/daily"
              aria-current="page"
              className="px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-md shadow-fuchsia-500/30"
            >
              每日運勢
            </Link>
            {[
              { href: '/ziwei', label: '紫微斗數' },
              { href: '/bazi', label: '八字四柱' },
              { href: '/astrology', label: '西洋占星' },
              { href: '/tarot', label: '塔羅占卜' },
              { href: '/life-number', label: '生命靈數' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition bg-white/5 text-violet-200/70 hover:text-white hover:bg-white/10"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-6 w-full flex-1 space-y-6">
        {/* 標題 */}
        <div className="flex items-start gap-3 sm:gap-4">
          <img
            src="/mascots/lineup.webp"
            alt="Omni-Astrology 吉祥物們"
            className="w-20 sm:w-24 h-auto rounded-3xl shrink-0"
          />
          <div className="space-y-2 min-w-0">
            <p className="text-xs text-pink-300 font-semibold">
              <Link href="/" className="hover:text-pink-200">首頁</Link>
              <span className="text-violet-200/50"> / 每日運勢</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-pink-200 via-violet-200 to-amber-100 bg-clip-text text-transparent">
              每日運勢卡
            </h1>
            <p className="text-sm text-violet-200/70 max-w-2xl leading-relaxed">
              {todayLabel}・農曆{calendar.lunarLabel}。輸入生日，抽一張只屬於你今天的運勢卡——同一天結果固定，明天再來會有新的。
            </p>
            <p className="text-xs text-emerald-300 font-semibold">
              ✓ 免費、免註冊、免登入
            </p>
          </div>
        </div>

        {/* 生日輸入 */}
        <div className="bg-white/[0.05] border border-white/10 rounded-3xl p-4 sm:p-5 shadow-[0_4px_24px_rgba(217,70,239,0.08)]">
          <label htmlFor="daily-birthdate" className="text-sm font-bold text-white">
            你的生日
          </label>
          <div className="mt-2.5 flex flex-col sm:flex-row sm:items-center gap-2.5">
            <input
              id="daily-birthdate"
              type="date"
              value={birthDate}
              max={toDateKey(today)}
              onChange={(e) => handleBirthDateChange(e.target.value)}
              className="bg-[#241a45] border border-white/15 text-pink-100 text-sm rounded-full px-4 py-2.5 focus:outline-none focus:border-pink-300 [color-scheme:dark]"
            />
            <p className="text-[11px] text-violet-200/60 leading-relaxed">
              {profiles.length > 0
                ? '已自動帶入你命盤檔案的生日，也可以改成別人的生日幫他看。'
                : '生日只用來產生你的專屬運勢種子，存在你的瀏覽器裡，不會上傳。'}
            </p>
          </div>
        </div>

        {fortune ? (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* 運勢分數與宜忌 */}
              <section
                aria-label="今日運勢分數"
                className="bg-white/[0.05] border border-white/10 rounded-3xl p-4 sm:p-6 shadow-[0_4px_24px_rgba(217,70,239,0.08)] space-y-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-extrabold text-white">
                    今日關鍵字：<span className="text-amber-200">{fortune.keyword}</span>
                  </h2>
                  <span className="text-xs text-violet-200/60">{fortune.dateKey}</span>
                </div>

                <div className="space-y-3">
                  {SCORE_ROWS.map((row) => {
                    const Icon = row.icon;
                    const value = fortune[row.key];
                    return (
                      <div key={row.key} className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 w-16 shrink-0 text-xs font-bold text-violet-100">
                          <Icon className="w-3.5 h-3.5 text-pink-300" />
                          {row.label}
                        </span>
                        <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${row.bar}`}
                            style={{ width: `${value}%` }}
                          />
                        </div>
                        <span className="w-8 shrink-0 text-right text-sm font-extrabold text-white">
                          {value}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#17102e]/70 border border-white/10 rounded-2xl p-3.5 text-center">
                    <p className="text-[11px] text-violet-200/60 font-semibold">幸運色</p>
                    <span
                      aria-hidden="true"
                      className="inline-block w-7 h-7 rounded-full border border-white/30 mt-1.5"
                      style={{ backgroundColor: fortune.luckyColor.hex }}
                    />
                    <p className="text-sm font-extrabold text-white mt-1">
                      {fortune.luckyColor.name}
                    </p>
                  </div>
                  <div className="bg-[#17102e]/70 border border-white/10 rounded-2xl p-3.5 text-center">
                    <p className="text-[11px] text-violet-200/60 font-semibold">幸運數字</p>
                    <p className="text-3xl font-extrabold bg-gradient-to-r from-pink-300 to-amber-200 bg-clip-text text-transparent mt-1">
                      {fortune.luckyNumber}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-emerald-400/10 border border-emerald-300/25 rounded-2xl p-3.5">
                    <p className="font-extrabold text-emerald-200 mb-1.5">今日宜</p>
                    <ul className="space-y-1 text-violet-50/90">
                      {fortune.suitable.map((item) => (
                        <li key={item}>・{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-rose-400/10 border border-rose-300/25 rounded-2xl p-3.5">
                    <p className="font-extrabold text-rose-200 mb-1.5">今日忌</p>
                    <ul className="space-y-1 text-violet-50/90">
                      {fortune.avoid.map((item) => (
                        <li key={item}>・{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-pink-100 bg-gradient-to-r from-pink-500/10 to-violet-500/10 border border-pink-300/25 rounded-2xl p-4">
                  「{fortune.quote}」
                </p>
              </section>

              {/* 分享卡 */}
              <section aria-label="分享你的運勢卡" className="space-y-3">
                <h2 className="text-base font-extrabold text-white text-center">
                  你的今日運勢卡
                </h2>
                <ShareCard
                  title="今日運勢卡"
                  subtitle={`${todayLabel}・農曆${calendar.lunarLabel}`}
                  keyword={fortune.keyword}
                  scores={SCORE_ROWS.map((row) => ({
                    label: row.label,
                    value: fortune[row.key],
                  }))}
                  highlights={[
                    `幸運色 ${fortune.luckyColor.name}`,
                    `幸運數字 ${fortune.luckyNumber}`,
                    `${calendar.currentJieQi}・${calendar.moonPhaseName}`,
                  ]}
                  quote={fortune.quote}
                  mascotSrc="/mascots/star-spirit.webp"
                  shareText={`我今天的運勢關鍵字是「${fortune.keyword}」，整體 ${fortune.overall} 分，幸運色是${fortune.luckyColor.name}、幸運數字 ${fortune.luckyNumber}。來抽一張你今天的運勢卡：`}
                  shareUrl="https://omni-astrology.vercel.app/daily"
                  fileName={`omni-daily-${fortune.dateKey}.png`}
                />
              </section>
            </div>

            {/* 本週三件小事 */}
            <section
              aria-label="本週三件小事"
              className="bg-white/[0.05] border border-white/10 rounded-3xl p-4 sm:p-6 shadow-[0_4px_24px_rgba(217,70,239,0.08)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-white">
                  本週三件小事
                  <span className="ml-2 text-xs font-semibold text-pink-300">
                    已完成 {checkedTasks.length} / {weeklyTasks.length}
                  </span>
                </h2>
                <span className="text-[11px] text-violet-200/60">
                  依你的生日為你挑的，下週一自動換新
                </span>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {weeklyTasks.map((task) => {
                  const done = checkedTasks.includes(task.id);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      aria-pressed={done}
                      onClick={() => toggleTask(task.id)}
                      className={`text-left rounded-2xl p-4 border transition cursor-pointer ${
                        done
                          ? 'bg-emerald-400/10 border-emerald-300/40'
                          : 'bg-[#17102e]/70 border-white/10 hover:border-pink-300/40'
                      }`}
                    >
                      <span className="flex items-start gap-2">
                        {done ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-violet-200/40 shrink-0" />
                        )}
                        <span
                          className={`text-sm font-bold leading-snug ${
                            done ? 'text-emerald-100 line-through' : 'text-white'
                          }`}
                        >
                          {task.title}
                        </span>
                      </span>
                      <span className="block mt-2 text-[11px] leading-relaxed text-violet-200/70">
                        {task.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
              {checkedTasks.length === weeklyTasks.length && weeklyTasks.length > 0 && (
                <p className="mt-3 text-center text-sm font-bold text-emerald-300">
                  本週三件小事全部完成，你正在把運勢活成日常
                </p>
              )}
            </section>
          </>
        ) : (
          <div className="p-8 text-center bg-white/[0.04] rounded-3xl border border-white/10 text-sm text-violet-200/80 leading-relaxed">
            輸入你的生日，今日運勢卡就會出現——分數、幸運色、宜忌與本週三件小事一次看完。
          </div>
        )}

        {/* 節氣與月相 */}
        <section
          aria-label="節氣與月相"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div className="bg-gradient-to-br from-emerald-400/10 via-white/[0.04] to-amber-300/[0.06] border border-emerald-300/25 rounded-3xl p-4 sm:p-5">
            <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Leaf className="w-4 h-4 text-emerald-300" />
              節氣提醒
            </h2>
            <p className="mt-2 text-sm text-violet-50/95 leading-relaxed">
              現在是<span className="font-extrabold text-amber-200">「{calendar.currentJieQi}」</span>
              （{calendar.currentJieQiDate} 起），下一個節氣
              <span className="font-extrabold text-amber-200">「{calendar.nextJieQi}」</span>
              在 {calendar.nextJieQiDate}，還有 {calendar.daysToNextJieQi} 天。
            </p>
            <p className="mt-1.5 text-xs text-violet-200/70 leading-relaxed">
              農曆{calendar.lunarLabel}。跟著節氣調整作息與飲食，是最古老也最有效的養生。
            </p>
          </div>
          <div className="bg-gradient-to-br from-indigo-400/10 via-white/[0.04] to-pink-300/[0.06] border border-indigo-300/25 rounded-3xl p-4 sm:p-5">
            <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Moon className="w-4 h-4 text-indigo-300" />
              月相提醒
            </h2>
            <p className="mt-2 text-sm text-violet-50/95 leading-relaxed">
              今晚是<span className="font-extrabold text-pink-200">「{calendar.moonPhaseName}」</span>
              ，月齡約 {calendar.moonAge} 天，亮面約 {calendar.moonIllumination}%。
            </p>
            <p className="mt-1.5 text-xs text-violet-200/70 leading-relaxed">
              {calendar.moonHint}
            </p>
          </div>
        </section>

        {/* 引導到完整測算 */}
        <div className="bg-gradient-to-r from-fuchsia-400/15 via-[#241a45] to-amber-300/10 border border-fuchsia-300/30 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-300" />
              想知道運勢背後的命盤原因嗎？
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              回首頁免費排一張完整命盤：紫微、八字、占星、靈數四合一，第一層解讀免費。
            </p>
          </div>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-fuchsia-500/30 shrink-0"
          >
            <span>回首頁免費排盤</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}
