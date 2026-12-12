'use client';

/**
 * 許願牆（本機版）
 * 自己的願望只存在裝置 localStorage，不上傳、別人看不到；
 * 牆上的「示範願望」是內建範例，不是真實使用者即時發文，UI 明確標示。
 * 未來共享版需要後端儲存與內容審核，目前先以本機版讓使用者許願與還願。
 */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import SiteFooter from '@/components/SiteFooter';
import {
  CATEGORY_EMOJI,
  SEED_WISHES,
  WISH_CATEGORIES,
  loadBlessings,
  loadMyWishes,
  saveBlessings,
  saveMyWishes,
  validateWish,
  type Wish,
  type WishCategory,
} from '@/lib/wishingWall';

type Filter = '全部' | WishCategory;

const CARD_STYLES = [
  'from-pink-400/15 to-rose-400/5 border-pink-300/30',
  'from-violet-400/15 to-purple-400/5 border-violet-300/30',
  'from-amber-300/15 to-orange-300/5 border-amber-300/30',
  'from-emerald-300/15 to-teal-300/5 border-emerald-300/30',
  'from-sky-300/15 to-indigo-300/5 border-sky-300/30',
];

function formatDate(ms: number): string {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export default function WishingWallClient() {
  const [myWishes, setMyWishes] = useState<Wish[]>([]);
  const [blessings, setBlessings] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);
  const [nickname, setNickname] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<WishCategory>('生活');
  const [filter, setFilter] = useState<Filter>('全部');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setMyWishes(loadMyWishes());
      setBlessings(loadBlessings());
      setLoaded(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const persist = (next: Wish[]) => {
    setMyWishes(next);
    saveMyWishes(next);
  };

  const handleSubmit = () => {
    const err = validateWish(nickname, content);
    if (err) {
      setError(err);
      setNotice('');
      return;
    }
    const wish: Wish = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      nickname: nickname.trim(),
      content: content.trim(),
      category,
      fulfilled: false,
      createdAt: Date.now(),
    };
    persist([wish, ...myWishes]);
    setContent('');
    setError('');
    setFilter('全部');
    setNotice('願望已掛上牆 ✨ 它只存在你的裝置裡，實現的那天記得回來還願。');
  };

  const toggleFulfilled = (id: string) => {
    persist(
      myWishes.map((w) => (w.id === id ? { ...w, fulfilled: !w.fulfilled } : w)),
    );
  };

  const removeWish = (id: string) => {
    persist(myWishes.filter((w) => w.id !== id));
  };

  const toggleBlessing = (id: string) => {
    const next = { ...blessings, [id]: !blessings[id] };
    setBlessings(next);
    saveBlessings(next);
  };

  const wall = useMemo(() => {
    const all = [...myWishes, ...SEED_WISHES];
    return filter === '全部' ? all : all.filter((w) => w.category === filter);
  }, [myWishes, filter]);

  const fulfilledCount = myWishes.filter((w) => w.fulfilled).length;

  return (
    <div className="dream-bg min-h-screen flex flex-col text-[#f6f1fb]">
      <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:py-14 flex-1">
        <div className="text-center mb-8">
          <Image
            src="/mascots/star-spirit.webp"
            alt="小星星吉祥物陪你許願"
            width={112}
            height={112}
            className="w-28 h-auto mx-auto rounded-3xl mb-4"
          />
          <p className="text-xs font-bold tracking-[0.3em] text-pink-300 mb-2">✦ 許願牆 ✦</p>
          <h1 className="text-2xl sm:text-3xl font-black leading-snug">
            把心願掛上星空，
            <br />
            實現了再回來還願
          </h1>
          <p className="mt-3 text-sm text-purple-200/90 leading-relaxed">
            寫下你最想實現的一件事，選個分類掛上牆；
            等它成真的那天，點一下「還願」，謝謝當初許願的自己。
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-xs text-pink-300 underline underline-offset-4 hover:text-pink-200"
          >
            ← 回首頁
          </Link>
        </div>

        {/* 本機版說明 */}
        <section className="rounded-3xl border border-emerald-300/25 bg-emerald-400/5 backdrop-blur-md p-4 sm:p-5 mb-5 text-center">
          <p className="text-xs text-emerald-200/90 leading-relaxed">
            🔒 目前是<strong>本機版</strong>：你的願望只存在你自己的裝置（localStorage），
            不會上傳、其他人也看不到。牆上標示「示範願望」的卡片是我們放的範例，
            不是其他使用者即時發文。共享版（大家真的能互相看見）需要後端與審核機制，之後再推出。
          </p>
        </section>

        {/* 許願表單 */}
        <section className="rounded-3xl border border-pink-300/30 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5 shadow-xl shadow-purple-950/40">
          <h2 className="text-sm font-bold text-pink-200 mb-4">🌠 許一個願</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {WISH_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer border ${
                  category === c
                    ? 'bg-pink-500/85 border-pink-300/70 text-white'
                    : 'bg-white/5 border-purple-300/30 text-purple-200 hover:border-pink-300/60'
                }`}
              >
                {CATEGORY_EMOJI[c]} {c}
              </button>
            ))}
          </div>
          <label className="block mb-3">
            <span className="block text-xs text-purple-200/80 mb-1.5">
              願望內容（4–120 字，不要放電話、Email 或社群帳號）
            </span>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              maxLength={160}
              placeholder="例如：希望今年能順利換到喜歡的工作，薪水和生活品質一起升級。"
              className="w-full rounded-2xl bg-[#17102e]/80 border border-purple-400/30 px-4 py-3 text-sm text-white placeholder:text-purple-300/40 outline-none focus:border-pink-300/70 resize-y"
            />
            <span className="block text-right text-[11px] text-purple-300/50 mt-1">
              {content.trim().length} / 120
            </span>
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="sm:w-56">
              <span className="block text-xs text-purple-200/80 mb-1.5">暱稱（選填）</span>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={20}
                placeholder="例如：小月亮"
                className="w-full rounded-2xl bg-[#17102e]/80 border border-purple-400/30 px-4 py-3 text-sm text-white placeholder:text-purple-300/40 outline-none focus:border-pink-300/70"
              />
            </label>
            <button
              type="button"
              onClick={handleSubmit}
              className="sm:self-end flex-1 rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 px-4 py-3.5 text-sm font-black text-white transition cursor-pointer shadow-lg shadow-pink-950/40"
            >
              ✨ 掛上許願牆
            </button>
          </div>
          {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}
          {notice && <p className="mt-3 text-xs text-emerald-300">{notice}</p>}
          {loaded && myWishes.length > 0 && (
            <p className="mt-3 text-[11px] text-purple-300/60">
              你已許了 {myWishes.length} 個願，其中 {fulfilledCount} 個已還願 🎉
            </p>
          )}
        </section>

        {/* 分類篩選 */}
        <div className="flex flex-wrap justify-center gap-2 mb-5">
          {(['全部', ...WISH_CATEGORIES] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer border ${
                filter === f
                  ? 'bg-violet-500/85 border-violet-300/70 text-white'
                  : 'bg-white/5 border-purple-300/30 text-purple-200 hover:border-violet-300/60'
              }`}
            >
              {f === '全部' ? '🌌 全部' : `${CATEGORY_EMOJI[f]} ${f}`}
            </button>
          ))}
        </div>

        {/* 願望牆 */}
        {!loaded ? (
          <p className="text-sm text-purple-200/70 text-center py-8">把願望掛上星空…</p>
        ) : wall.length === 0 ? (
          <p className="text-sm text-purple-200/70 text-center py-8">
            這個分類還沒有願望，來許第一個吧。
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {wall.map((wish, idx) => {
              const mine = !wish.seed;
              const blessed = blessings[wish.id] === true;
              return (
                <li
                  key={wish.id}
                  className={`rounded-3xl border bg-gradient-to-br backdrop-blur-md p-5 flex flex-col ${
                    CARD_STYLES[idx % CARD_STYLES.length]
                  } ${wish.fulfilled ? 'opacity-90' : ''}`}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="rounded-full bg-white/10 border border-white/20 px-2.5 py-0.5 text-[11px] font-bold text-purple-100">
                      {CATEGORY_EMOJI[wish.category]} {wish.category}
                    </span>
                    {wish.seed ? (
                      <span className="rounded-full bg-slate-400/15 border border-slate-300/30 px-2.5 py-0.5 text-[11px] font-bold text-slate-300">
                        示範願望
                      </span>
                    ) : (
                      <span className="rounded-full bg-pink-400/20 border border-pink-300/40 px-2.5 py-0.5 text-[11px] font-bold text-pink-200">
                        我的願望
                      </span>
                    )}
                    {wish.fulfilled && (
                      <span className="rounded-full bg-amber-300/20 border border-amber-300/40 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                        🎉 已還願
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-white/95 leading-relaxed flex-1 break-words">
                    {wish.content}
                  </p>
                  <p className="mt-3 text-[11px] text-purple-200/70">
                    {wish.nickname ? `— ${wish.nickname}` : '— 匿名許願者'}
                    {mine && wish.createdAt ? `・${formatDate(wish.createdAt)}` : ''}
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleBlessing(wish.id)}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer border ${
                        blessed
                          ? 'bg-pink-500/85 border-pink-300/70 text-white'
                          : 'bg-white/5 border-purple-300/30 text-purple-200 hover:border-pink-300/60'
                      }`}
                      aria-pressed={blessed}
                    >
                      {blessed ? '💖 已送祝福' : '🤍 送上祝福'}
                    </button>
                    {mine && (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleFulfilled(wish.id)}
                          className="rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer border bg-white/5 border-amber-300/30 text-amber-200 hover:border-amber-300/70"
                        >
                          {wish.fulfilled ? '取消還願' : '🙏 還願'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeWish(wish.id)}
                          className="ml-auto text-[11px] text-purple-300/60 hover:text-rose-300 transition cursor-pointer"
                          aria-label="刪除這個願望"
                        >
                          刪除
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-8 text-center text-[11px] text-purple-300/60 leading-relaxed px-2">
          「送上祝福」只會記在你自己的裝置上，不代表真實人氣數字。
          許願是給自己的一個約定，願望會不會實現，還是靠每天的一小步——星星陪你一起努力。
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
