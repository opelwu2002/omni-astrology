'use client';

/**
 * 解夢查詢（/dream）
 * 搜尋框即時篩選、分類瀏覽、點選看解析；查不到時以關鍵字種子生成通用解析並推薦相近關鍵字。
 * 純前端計算、免註冊；文案溫和不恐嚇，僅供參考。
 */
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MoonStar, Search, Sparkles, Heart, Lightbulb, Brain } from 'lucide-react';
import SiteFooter from '@/components/SiteFooter';
import {
  DREAM_CATEGORIES,
  DREAM_ENTRIES,
  generateGenericDream,
  relatedDreams,
  searchDreams,
  type DreamEntry,
  type DreamTendency,
} from '@/lib/dreamData';

const TENDENCY_STYLE: Record<DreamTendency, string> = {
  吉: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/30',
  平: 'bg-sky-400/20 text-sky-200 border-sky-300/30',
  提醒: 'bg-amber-400/20 text-amber-200 border-amber-300/30',
};

const NAV = [
  { href: '/dream', label: '解夢' },
  { href: '/name', label: '姓名學' },
  { href: '/auspicious-days', label: '擇日' },
  { href: '/ziwei', label: '紫微斗數' },
  { href: '/tarot', label: '塔羅占卜' },
];

function DreamDetail({ entry, isGeneric }: { entry: DreamEntry; isGeneric?: boolean }) {
  return (
    <article className="bg-white/[0.06] border border-pink-300/25 rounded-[2rem] p-5 sm:p-7 shadow-[0_8px_40px_rgba(244,114,182,0.12)] space-y-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
          夢見「{entry.keyword}」
        </h2>
        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${TENDENCY_STYLE[entry.tendency]}`}>
          {entry.tendency === '吉' ? '吉夢傾向' : entry.tendency === '平' ? '平穩傾向' : '溫馨提醒'}
        </span>
        <span className="px-3 py-1 rounded-full text-xs bg-white/10 text-violet-200">
          {entry.category}
        </span>
        {isGeneric && (
          <span className="px-3 py-1 rounded-full text-xs bg-fuchsia-400/20 text-fuchsia-200">
            通用解析
          </span>
        )}
      </div>
      <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed">
        <p className="flex gap-2.5">
          <MoonStar className="w-5 h-5 text-pink-300 shrink-0 mt-0.5" />
          <span><span className="font-bold text-pink-200">傳統解析：</span>{entry.meaning}</span>
        </p>
        <p className="flex gap-2.5">
          <Brain className="w-5 h-5 text-violet-300 shrink-0 mt-0.5" />
          <span><span className="font-bold text-violet-200">心理層面：</span>{entry.psychology}</span>
        </p>
        <p className="flex gap-2.5">
          <Lightbulb className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <span><span className="font-bold text-amber-200">溫馨建議：</span>{entry.advice}</span>
        </p>
      </div>
    </article>
  );
}

export default function DreamClient() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('全部');
  const [selected, setSelected] = useState<DreamEntry | null>(null);

  const results = useMemo(() => {
    const searched = searchDreams(query);
    return category === '全部' ? searched : searched.filter((e) => e.category === category);
  }, [query, category]);

  const trimmed = query.trim();
  const exactHit = DREAM_ENTRIES.some(
    (e) => e.keyword === trimmed || e.aliases.includes(trimmed),
  );
  const showGeneric = trimmed.length > 0 && !exactHit;
  const generic = useMemo(
    () => (showGeneric ? generateGenericDream(trimmed) : null),
    [showGeneric, trimmed],
  );
  const related = useMemo(
    () => (showGeneric ? relatedDreams(trimmed) : []),
    [showGeneric, trimmed],
  );

  const pick = (entry: DreamEntry) => {
    setSelected(entry);
    setQuery(entry.keyword);
  };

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
                aria-current={item.href === '/dream' ? 'page' : undefined}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  item.href === '/dream'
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
            src="/mascots/divination-bird.webp"
            alt="解夢小鳥吉祥物"
            className="w-20 sm:w-24 h-auto rounded-3xl shrink-0"
          />
          <div className="space-y-2 min-w-0">
            <p className="text-xs text-pink-300 font-semibold">
              <Link href="/" className="hover:text-pink-200">首頁</Link>
              <span className="text-violet-200/50"> / 解夢</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-pink-200 via-violet-200 to-amber-100 bg-clip-text text-transparent">
              周公解夢・夢境解析
            </h1>
            <p className="text-sm text-violet-200/70 leading-relaxed max-w-2xl">
              昨晚做了什麼夢？輸入夢裡最印象深刻的關鍵字，例如「蛇」「掉牙」「前任」，
              小鳥信使陪你一起看傳統解析與心理層面的溫馨提醒。
            </p>
            <p className="text-xs text-emerald-300 font-semibold">✓ 免費查詢，不用註冊、不用登入</p>
          </div>
        </div>

        <div className="relative">
          <Search className="w-5 h-5 text-pink-300 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(null);
            }}
            placeholder="輸入夢境關鍵字，例如：蛇、結婚、掉牙、飛翔…"
            aria-label="夢境關鍵字"
            className="w-full bg-white/[0.07] border border-pink-300/30 rounded-full pl-12 pr-5 py-3.5 text-base text-white placeholder:text-violet-200/40 focus:outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-400/30"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="夢境分類">
          {DREAM_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              onClick={() => setCategory(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                category === c
                  ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-md shadow-fuchsia-500/30'
                  : 'bg-white/5 text-violet-200/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {selected && <DreamDetail entry={selected} />}
        {!selected && generic && (
          <div className="space-y-4">
            <DreamDetail entry={generic} isGeneric />
            <div className="space-y-2">
              <p className="text-sm font-bold text-violet-100 flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-pink-300" />
                你可能也想看的相近夢境
              </p>
              <div className="flex flex-wrap gap-2">
                {related.map((e) => (
                  <button
                    key={e.keyword}
                    type="button"
                    onClick={() => pick(e)}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/[0.07] border border-white/15 text-pink-200 hover:bg-pink-400/20 transition cursor-pointer"
                  >
                    夢見{e.keyword}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <section aria-label="夢境關鍵字列表" className="space-y-3">
          <h2 className="text-base font-extrabold text-white">
            {trimmed ? `「${trimmed}」相關夢境（${results.length}）` : `熱門夢境關鍵字（${results.length}）`}
          </h2>
          {results.length === 0 ? (
            <p className="text-sm text-violet-200/60 bg-white/[0.04] border border-white/10 rounded-3xl p-5">
              資料庫裡還沒有完全相同的關鍵字，上面已為你生成通用解析，也可以點相近夢境看看。
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {results.map((e) => (
                <button
                  key={e.keyword}
                  type="button"
                  onClick={() => pick(e)}
                  className={`text-left rounded-3xl border p-4 transition cursor-pointer hover:-translate-y-0.5 ${
                    selected?.keyword === e.keyword
                      ? 'bg-pink-400/15 border-pink-300/50'
                      : 'bg-white/[0.05] border-white/10 hover:border-pink-300/40 hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-white">夢見{e.keyword}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${TENDENCY_STYLE[e.tendency]}`}>
                      {e.tendency}
                    </span>
                  </span>
                  <span className="block text-xs text-violet-200/60 mt-1.5 line-clamp-2 leading-relaxed">
                    {e.meaning}
                  </span>
                  <span className="block text-[11px] text-pink-300/80 mt-2">{e.category}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        <p className="text-xs text-violet-200/50 leading-relaxed bg-white/[0.03] border border-white/10 rounded-3xl p-4">
          夢境解析結合傳統解夢說法與心理學觀點，僅供參考與自我探索，不構成預言或醫療建議。
          若反覆做惡夢影響睡眠，建議調整作息，必要時尋求專業協助。願你今晚好夢。
        </p>
      </div>
      <SiteFooter />
    </main>
  );
}
