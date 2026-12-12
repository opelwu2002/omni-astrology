'use client';

/**
 * 塔羅日記
 * 每日抽一張大阿爾克那（正／逆位）+ 心情與筆記，全部存 localStorage。
 * 同一天以一張為原則；可以重抽，重抽會取代今日的牌（心情與筆記保留，並記錄重抽次數）。
 * 資料只存在使用者自己的裝置，不上傳。
 */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import SiteFooter from '@/components/SiteFooter';
import {
  DIARY_CARDS,
  MOODS,
  calcStreak,
  drawCard,
  loadDiary,
  saveDiary,
  todayKey,
  type DiaryEntry,
} from '@/lib/tarotDiary';

function formatDateLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const weekday = ['日', '一', '二', '三', '四', '五', '六'][new Date(y, m - 1, d).getDay()];
  return `${y} 年 ${m} 月 ${d} 日（週${weekday}）`;
}

export default function TarotDiaryClient() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [mood, setMood] = useState('');
  const [note, setNote] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [justDrew, setJustDrew] = useState(false);

  const [today] = useState(() => todayKey());
  const todayEntry = entries.find((e) => e.date === today) ?? null;

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
    const loadedEntries = loadDiary();
    setEntries(loadedEntries);
    const t = loadedEntries.find((e) => e.date === todayKey());
    if (t) {
      setMood(t.mood);
      setNote(t.note);
    }
    setLoaded(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const persist = (next: DiaryEntry[]) => {
    const sorted = [...next].sort((a, b) => (a.date < b.date ? 1 : -1));
    setEntries(sorted);
    saveDiary(sorted);
  };

  const handleDraw = () => {
    const drawn = drawCard();
    setJustDrew(true);
    if (todayEntry) {
      // 重抽：取代今日牌面，保留心情與筆記
      persist(
        entries.map((e) =>
          e.date === today
            ? {
                ...e,
                cardId: drawn.cardId,
                reversed: drawn.reversed,
                redrawCount: e.redrawCount + 1,
                updatedAt: Date.now(),
              }
            : e,
        ),
      );
    } else {
      persist([
        ...entries,
        {
          date: today,
          cardId: drawn.cardId,
          reversed: drawn.reversed,
          mood,
          note: note.trim(),
          redrawCount: 0,
          updatedAt: Date.now(),
        },
      ]);
    }
    setSavedMsg('');
  };

  const handleSaveNote = () => {
    if (!todayEntry) return;
    persist(
      entries.map((e) =>
        e.date === today ? { ...e, mood, note: note.trim(), updatedAt: Date.now() } : e,
      ),
    );
    setSavedMsg('已存進你的日記本 ✓（只存在這台裝置）');
  };

  const handleDelete = (date: string) => {
    persist(entries.filter((e) => e.date !== date));
    if (date === today) {
      setMood('');
      setNote('');
      setJustDrew(false);
    }
  };

  const stats = useMemo(() => {
    const counts = new Map<number, number>();
    let reversedCount = 0;
    for (const e of entries) {
      counts.set(e.cardId, (counts.get(e.cardId) ?? 0) + 1);
      if (e.reversed) reversedCount += 1;
    }
    const top = [...counts.entries()]
      .map(([cardId, count]) => ({ card: DIARY_CARDS[cardId], count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    return {
      total: entries.length,
      streak: calcStreak(entries),
      reversedCount,
      uprightCount: entries.length - reversedCount,
      top,
      maxTop: top[0]?.count ?? 1,
    };
  }, [entries]);

  const card = todayEntry ? DIARY_CARDS[todayEntry.cardId] : null;
  const side = card && todayEntry ? (todayEntry.reversed ? card.reversed : card.upright) : null;

  return (
    <div className="dream-bg min-h-screen flex flex-col text-[#f6f1fb]">
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14 flex-1">
        <div className="text-center mb-8">
          <Image
            src="/mascots/tarot-owl.webp"
            alt="塔羅貓頭鷹吉祥物陪你寫日記"
            width={112}
            height={112}
            className="w-28 h-auto mx-auto rounded-3xl mb-4"
          />
          <p className="text-xs font-bold tracking-[0.3em] text-pink-300 mb-2">✦ 塔羅日記 ✦</p>
          <h1 className="text-2xl sm:text-3xl font-black leading-snug">
            每天抽一張牌，
            <br />
            把今天的心情收進日記本
          </h1>
          <p className="mt-3 text-sm text-purple-200/90 leading-relaxed">
            大阿爾克那 22 張、正逆位都有。抽完寫下今天的心情與小事，
            累積久了，就能看出哪些牌最常來找你。
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-xs text-pink-300 underline underline-offset-4 hover:text-pink-200"
          >
            ← 回首頁
          </Link>
        </div>

        {/* 隱私說明 */}
        <section className="rounded-3xl border border-emerald-300/25 bg-emerald-400/5 backdrop-blur-md p-4 sm:p-5 mb-5 text-center">
          <p className="text-xs text-emerald-200/90 leading-relaxed">
            🔒 你的日記只存在你自己的裝置（瀏覽器 localStorage），不會上傳到任何伺服器，
            我們也看不到。換裝置或清除瀏覽器資料時，日記會跟著消失，請自行留意。
          </p>
        </section>

        {/* 今日抽牌 */}
        <section className="rounded-3xl border border-pink-300/30 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5 shadow-xl shadow-purple-950/40">
          <h2 className="text-sm font-bold text-pink-200 mb-1">🌙 今日之牌・{formatDateLabel(today)}</h2>
          <p className="text-xs text-purple-200/70 mb-4">
            一天一張為原則，讓牌陪你過完今天；真的想換也可以重抽，
            重抽會取代今天的牌（心情與筆記會保留），並記下重抽次數，誠實面對自己也是一種儀式。
          </p>

          {!loaded ? (
            <p className="text-sm text-purple-200/70 text-center py-8">翻開日記本中…</p>
          ) : card && side && todayEntry ? (
            <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
              {/* 牌面 */}
              <div
                key={`${todayEntry.cardId}-${todayEntry.reversed}-${todayEntry.redrawCount}`}
                className={`shrink-0 w-40 rounded-3xl border border-amber-200/40 bg-gradient-to-b from-[#3b2566] via-[#2a1a4e] to-[#1d1238] px-4 py-6 text-center shadow-2xl shadow-purple-950/60 ${
                  justDrew ? 'animate-pulse' : ''
                }`}
              >
                <p className="text-[10px] tracking-[0.3em] text-amber-200/80">
                  {todayEntry.reversed ? '逆位' : '正位'}
                </p>
                <p
                  className={`text-6xl my-4 ${todayEntry.reversed ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                >
                  {card.symbol}
                </p>
                <p className="text-xl font-black text-white">{card.name}</p>
                <p className="text-[11px] text-purple-200/80 mt-0.5">
                  {card.nameEn}・{card.element}元素
                </p>
              </div>
              {/* 解讀 */}
              <div className="flex-1 w-full">
                <p className="text-base font-black text-amber-200">{side.title}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {side.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full bg-pink-400/15 border border-pink-300/30 px-2.5 py-0.5 text-[11px] font-bold text-pink-200"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-sm text-purple-100/90 leading-relaxed">
                  <span className="font-bold text-emerald-300">今日小指引：</span>
                  {side.advice}
                </p>
                {todayEntry.redrawCount > 0 && (
                  <p className="mt-2 text-[11px] text-purple-300/60">
                    今天已重抽 {todayEntry.redrawCount} 次——沒關係，牌都懂。
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleDraw}
                  className="mt-4 rounded-2xl bg-white/5 border border-purple-300/40 hover:border-pink-300/70 px-4 py-2.5 text-xs font-bold text-purple-100 transition cursor-pointer"
                >
                  🔄 重抽一張（取代今日之牌）
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="mx-auto w-40 rounded-3xl border-2 border-dashed border-purple-300/40 bg-[#17102e]/60 px-4 py-10 text-center">
                <p className="text-5xl" aria-hidden="true">✨</p>
                <p className="mt-3 text-xs text-purple-200/80 leading-relaxed">
                  深呼吸，想著今天，
                  <br />
                  再翻開屬於你的牌
                </p>
              </div>
              <button
                type="button"
                onClick={handleDraw}
                className="mt-5 rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 px-6 py-3.5 text-sm font-black text-white transition cursor-pointer shadow-lg shadow-pink-950/40"
              >
                🃏 抽今日之牌
              </button>
            </div>
          )}

          {/* 心情與筆記 */}
          {loaded && todayEntry && (
            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="text-xs font-bold text-purple-200 mb-2">今天的心情是…</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(mood === m ? '' : m)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer border ${
                      mood === m
                        ? 'bg-pink-500/85 border-pink-300/70 text-white'
                        : 'bg-white/5 border-purple-300/30 text-purple-200 hover:border-pink-300/60'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <label className="block">
                <span className="block text-xs font-bold text-purple-200 mb-1.5">
                  今天發生了什麼？（只有你看得到）
                </span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="例如：面試順利結束，晚上和朋友吃了火鍋。牌說的勇氣，好像真的用上了。"
                  className="w-full rounded-2xl bg-[#17102e]/80 border border-purple-400/30 px-4 py-3 text-sm text-white placeholder:text-purple-300/40 outline-none focus:border-pink-300/70 resize-y"
                />
              </label>
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="rounded-2xl bg-pink-500/85 hover:bg-pink-500 px-5 py-2.5 text-xs font-black text-white transition cursor-pointer"
                >
                  💾 存進日記本
                </button>
                {savedMsg && <p className="text-xs text-emerald-300">{savedMsg}</p>}
              </div>
            </div>
          )}
        </section>

        {/* 統計 */}
        {loaded && stats.total > 0 && (
          <section className="rounded-3xl border border-purple-400/25 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5">
            <h2 className="text-sm font-bold text-purple-200 mb-4">📊 你的塔羅足跡</h2>
            <div className="grid grid-cols-3 gap-3 text-center mb-5">
              <div className="rounded-2xl bg-[#17102e]/70 border border-purple-400/20 py-3">
                <p className="text-xl font-black text-amber-200">{stats.total}</p>
                <p className="text-[11px] text-purple-200/70 mt-0.5">記錄天數</p>
              </div>
              <div className="rounded-2xl bg-[#17102e]/70 border border-purple-400/20 py-3">
                <p className="text-xl font-black text-pink-300">{stats.streak}</p>
                <p className="text-[11px] text-purple-200/70 mt-0.5">連續天數</p>
              </div>
              <div className="rounded-2xl bg-[#17102e]/70 border border-purple-400/20 py-3">
                <p className="text-xl font-black text-emerald-300">
                  {stats.uprightCount} / {stats.reversedCount}
                </p>
                <p className="text-[11px] text-purple-200/70 mt-0.5">正位 / 逆位</p>
              </div>
            </div>
            <p className="text-xs font-bold text-purple-200 mb-2">最常來找你的牌</p>
            <ul className="space-y-2">
              {stats.top.map(({ card: c, count }) => (
                <li key={c.id} className="flex items-center gap-3 text-sm">
                  <span className="w-24 shrink-0 font-bold text-purple-100">
                    {c.symbol} {c.name}
                  </span>
                  <span className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                    <span
                      className="block h-full rounded-full bg-gradient-to-r from-pink-400 to-violet-400"
                      style={{ width: `${Math.round((count / stats.maxTop) * 100)}%` }}
                    />
                  </span>
                  <span className="w-10 shrink-0 text-right text-xs text-purple-200/80">
                    {count} 次
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 歷史列表 */}
        {loaded && entries.length > 0 && (
          <section className="rounded-3xl border border-purple-400/25 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5">
            <h2 className="text-sm font-bold text-purple-200 mb-4">📖 日記回顧</h2>
            <ul className="space-y-3">
              {entries.map((e) => {
                const c = DIARY_CARDS[e.cardId];
                const s = e.reversed ? c.reversed : c.upright;
                return (
                  <li
                    key={e.date}
                    className="rounded-2xl bg-[#17102e]/70 border border-purple-400/20 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`text-3xl shrink-0 ${e.reversed ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      >
                        {c.symbol}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-black text-white">
                          {c.name}
                          <span className={e.reversed ? 'text-rose-300' : 'text-emerald-300'}>
                            {' '}
                            {e.reversed ? '逆位' : '正位'}
                          </span>
                          {e.mood && (
                            <span className="ml-2 rounded-full bg-pink-400/15 border border-pink-300/30 px-2 py-0.5 text-[10px] font-bold text-pink-200">
                              {e.mood}
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-purple-300/70 mt-0.5">
                          {formatDateLabel(e.date)}
                          {e.date === today ? '・今天' : ''}
                          {e.redrawCount > 0 ? `・重抽 ${e.redrawCount} 次` : ''}
                        </p>
                        <p className="text-xs text-purple-200/85 mt-1">{s.title}</p>
                        {e.note && (
                          <p className="text-sm text-purple-100/90 leading-relaxed mt-2 whitespace-pre-wrap break-words">
                            {e.note}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(e.date)}
                        className="shrink-0 text-[11px] text-purple-300/60 hover:text-rose-300 transition cursor-pointer"
                        aria-label={`刪除 ${e.date} 的日記`}
                      >
                        刪除
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {loaded && entries.length === 0 && (
          <p className="text-center text-xs text-purple-300/60 leading-relaxed px-2">
            日記本還是空的——抽下第一張牌，開始你的每日儀式吧。
            塔羅日記是自我覺察的小工具，牌義僅供參考，今天怎麼過，還是你說了算。
          </p>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
