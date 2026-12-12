'use client';

/**
 * 姓名學五格分析（/name）
 * 輸入姓名（2～4 字）→ 筆劃五格（天格／人格／地格／外格／總格）＋81 數理吉凶＋三才五行。
 * 查不到的字可手動輸入筆劃；單姓／複姓可自動判斷或手動切換。純前端計算，僅供參考娛樂。
 */
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { PenLine, Sparkles, RotateCcw } from 'lucide-react';
import SiteFooter from '@/components/SiteFooter';
import {
  COMPOUND_SURNAMES,
  GRID_INFO,
  NAME_STROKES,
  computeFiveGrids,
  number81Info,
  wuxingOf,
  wuxingRelation,
  type FortuneLevel,
} from '@/lib/nameStrokes';

const NAV = [
  { href: '/dream', label: '解夢' },
  { href: '/name', label: '姓名學' },
  { href: '/auspicious-days', label: '擇日' },
  { href: '/ziwei', label: '紫微斗數' },
  { href: '/tarot', label: '塔羅占卜' },
];

const LEVEL_STYLE: Record<FortuneLevel, string> = {
  大吉: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/30',
  吉: 'bg-teal-400/20 text-teal-200 border-teal-300/30',
  半吉: 'bg-sky-400/20 text-sky-200 border-sky-300/30',
  提醒: 'bg-amber-400/20 text-amber-200 border-amber-300/30',
};

type SurnameMode = 'auto' | 'single' | 'compound';

export default function NameClient() {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<SurnameMode>('auto');
  const [manual, setManual] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const chars = useMemo(() => Array.from(name.trim()).slice(0, 4), [name]);
  const surnameLen = useMemo(() => {
    if (chars.length < 2) return 1;
    if (mode === 'single') return 1;
    if (mode === 'compound') return Math.min(2, chars.length - 1);
    // 自動：前兩字為常見複姓且總字數 ≥3 時視為複姓
    return chars.length >= 3 && COMPOUND_SURNAMES.includes(chars[0] + chars[1]) ? 2 : 1;
  }, [chars, mode]);

  const strokes = chars.map((ch, i) => {
    const manualVal = manual[i]?.trim();
    if (manualVal && /^\d+$/.test(manualVal)) return Number(manualVal);
    return NAME_STROKES[ch] ?? null;
  });
  const unknownIdx = strokes
    .map((s, i) => (s === null ? i : -1))
    .filter((i) => i >= 0);
  const ready =
    chars.length >= 2 && chars.length - surnameLen >= 1 && unknownIdx.length === 0;

  const grids = useMemo(() => {
    if (!ready) return null;
    const nums = strokes as number[];
    return computeFiveGrids(nums.slice(0, surnameLen), nums.slice(surnameLen));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, name, surnameLen, manual]);

  const reset = () => {
    setName('');
    setManual({});
    setSubmitted(false);
    setMode('auto');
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
                aria-current={item.href === '/name' ? 'page' : undefined}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  item.href === '/name'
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
            src="/mascots/lineup.webp"
            alt="Omni-Astrology 吉祥物大集合"
            className="w-28 sm:w-36 h-auto rounded-3xl shrink-0"
          />
          <div className="space-y-2 min-w-0">
            <p className="text-xs text-pink-300 font-semibold">
              <Link href="/" className="hover:text-pink-200">首頁</Link>
              <span className="text-violet-200/50"> / 姓名學</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-pink-200 via-violet-200 to-amber-100 bg-clip-text text-transparent">
              姓名學五格分析
            </h1>
            <p className="text-sm text-violet-200/70 leading-relaxed max-w-2xl">
              輸入姓名（2～4 字），立即看天格、人格、地格、外格、總格的筆劃數理與吉凶，
              還有三才五行配置。幫寶寶取名、想了解自己名字的能量，都可以玩玩看。
            </p>
            <p className="text-xs text-emerald-300 font-semibold">✓ 免費測算，不用註冊、不用登入</p>
          </div>
        </div>

        <section className="bg-white/[0.05] border border-white/10 rounded-[2rem] p-5 sm:p-7 space-y-5 shadow-[0_8px_40px_rgba(167,139,250,0.10)]">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <PenLine className="w-5 h-5 text-pink-300 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value.replace(/\s+/g, '').slice(0, 4));
                  setManual({});
                  setSubmitted(false);
                }}
                placeholder="輸入姓名，例如：王小明、歐陽娜娜"
                aria-label="姓名"
                maxLength={4}
                className="w-full bg-white/[0.07] border border-pink-300/30 rounded-full pl-12 pr-5 py-3.5 text-lg tracking-[0.3em] text-white placeholder:text-violet-200/40 placeholder:tracking-normal focus:outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-400/30"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as SurnameMode)}
                aria-label="姓氏類型"
                className="bg-[#241a45] border border-white/15 text-pink-200 text-sm rounded-full px-4 py-3 focus:outline-none focus:border-pink-300 cursor-pointer"
              >
                <option value="auto">自動判斷姓氏</option>
                <option value="single">單姓</option>
                <option value="compound">複姓</option>
              </select>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full text-sm font-semibold bg-white/5 text-violet-200/80 hover:bg-white/10 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> 清除
              </button>
            </div>
          </div>

          {chars.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm text-violet-200/80">
                姓氏：<span className="font-bold text-white">{chars.slice(0, surnameLen).join('')}</span>
                <span className="mx-2 text-violet-200/40">｜</span>
                名字：<span className="font-bold text-white">{chars.slice(surnameLen).join('') || '（請再輸入名字）'}</span>
                <span className="ml-2 text-xs text-violet-200/50">
                  （{surnameLen === 2 ? '複姓' : '單姓'}・{chars.length - surnameLen} 字名）
                </span>
              </p>
              <div className="flex flex-wrap gap-3">
                {chars.map((ch, i) => (
                  <div
                    key={`${ch}-${i}`}
                    className="bg-white/[0.06] border border-white/12 rounded-3xl px-4 py-3 text-center min-w-[92px]"
                  >
                    <div className="text-3xl font-extrabold text-white">{ch}</div>
                    <div className="text-[11px] text-pink-300 mt-0.5">
                      {i < surnameLen ? '姓氏' : '名字'}
                    </div>
                    {NAME_STROKES[ch] !== undefined && !manual[i] ? (
                      <div className="text-sm text-violet-100 mt-1">{NAME_STROKES[ch]} 劃</div>
                    ) : (
                      <label className="block mt-1.5">
                        <span className="text-[11px] text-amber-200">
                          {NAME_STROKES[ch] === undefined ? '查無此字，請輸入筆劃' : '手動筆劃'}
                        </span>
                        <input
                          inputMode="numeric"
                          value={manual[i] ?? ''}
                          onChange={(e) =>
                            setManual((prev) => ({
                              ...prev,
                              [i]: e.target.value.replace(/[^\d]/g, '').slice(0, 2),
                            }))
                          }
                          placeholder={NAME_STROKES[ch] ? String(NAME_STROKES[ch]) : '劃'}
                          aria-label={`${ch} 的筆劃`}
                          className="mt-1 w-16 bg-[#241a45] border border-amber-300/40 rounded-full px-3 py-1 text-center text-sm text-white focus:outline-none focus:border-amber-300"
                        />
                      </label>
                    )}
                    {NAME_STROKES[ch] !== undefined && (
                      <button
                        type="button"
                        onClick={() =>
                          setManual((prev) => ({ ...prev, [i]: prev[i] ? '' : String(NAME_STROKES[ch]) }))
                        }
                        className="text-[11px] text-violet-200/50 hover:text-pink-300 mt-1 cursor-pointer"
                      >
                        {manual[i] ? '用內建筆劃' : '改筆劃'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {chars.length < 2 && (
                <p className="text-sm text-amber-200">請輸入完整姓名（至少 2 個字）。</p>
              )}
              {unknownIdx.length > 0 && (
                <p className="text-sm text-amber-200">
                  「{unknownIdx.map((i) => chars[i]).join('、')}」不在內建筆劃表中，請在上方手動輸入筆劃後即可分析。
                </p>
              )}
              <button
                type="button"
                disabled={!ready}
                onClick={() => setSubmitted(true)}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full font-extrabold text-white bg-gradient-to-r from-pink-500 to-violet-500 shadow-lg shadow-fuchsia-500/30 transition enabled:hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                開始五格分析
              </button>
            </div>
          )}
        </section>

        {submitted && grids && (
          <section aria-label="五格分析結果" className="space-y-5">
            <h2 className="text-xl font-extrabold text-white">
              「{chars.join('')}」的五格分析
              <span className="ml-2 text-sm font-semibold text-violet-200/60">
                總筆劃 {strokes.reduce<number>((a, b) => a + (b ?? 0), 0)} 劃
              </span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {GRID_INFO.map((grid) => {
                const value = grids[grid.key];
                const info = number81Info(value);
                return (
                  <article
                    key={grid.key}
                    className={`rounded-[1.75rem] border p-5 space-y-2.5 ${
                      grid.key === 'ren'
                        ? 'bg-pink-400/12 border-pink-300/45 shadow-[0_8px_36px_rgba(244,114,182,0.18)]'
                        : 'bg-white/[0.05] border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-white text-lg">
                        {grid.label}
                        <span className="ml-2 text-2xl bg-gradient-to-r from-pink-200 to-amber-100 bg-clip-text text-transparent">
                          {value}
                        </span>
                        <span className="text-xs text-violet-200/60 ml-1">劃・{wuxingOf(value)}行</span>
                      </h3>
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${LEVEL_STYLE[info.level]}`}>
                        {info.level}
                      </span>
                    </div>
                    <p className="text-xs text-violet-200/60">{grid.meaning}</p>
                    <p className="text-sm font-bold text-pink-200">
                      {info.number} 數・{info.title}
                    </p>
                    <p className="text-sm text-violet-100/85 leading-relaxed">{info.description}</p>
                  </article>
                );
              })}
              <article className="rounded-[1.75rem] border border-violet-300/35 bg-violet-400/10 p-5 space-y-2.5">
                <h3 className="font-extrabold text-white text-lg">三才五行</h3>
                <p className="text-2xl font-extrabold tracking-[0.2em] text-center py-1">
                  <span className="text-sky-200">{wuxingOf(grids.tian)}</span>
                  <span className="text-violet-200/40 mx-1">→</span>
                  <span className="text-pink-200">{wuxingOf(grids.ren)}</span>
                  <span className="text-violet-200/40 mx-1">→</span>
                  <span className="text-amber-200">{wuxingOf(grids.di)}</span>
                </p>
                <p className="text-xs text-violet-200/60 text-center">天格 → 人格 → 地格</p>
                <ul className="text-sm text-violet-100/85 space-y-1.5 leading-relaxed">
                  <li>天格與人格：{wuxingRelation(wuxingOf(grids.tian), wuxingOf(grids.ren))}</li>
                  <li>人格與地格：{wuxingRelation(wuxingOf(grids.ren), wuxingOf(grids.di))}</li>
                  <li>天格與地格：{wuxingRelation(wuxingOf(grids.tian), wuxingOf(grids.di))}</li>
                </ul>
                <p className="text-xs text-violet-200/60 leading-relaxed">
                  三才相生或比和代表根基與發展較順；相剋也不必擔心，多半只是需要多一點磨合與包容。
                </p>
              </article>
            </div>
            <p className="text-sm text-violet-100/85 bg-white/[0.04] border border-white/10 rounded-3xl p-5 leading-relaxed">
              小提醒：人格（{grids.ren} 劃・{number81Info(grids.ren).title}）是五格核心，
              總格（{grids.zong} 劃・{number81Info(grids.zong).title}）看中晚年格局。
              名字是陪伴一生的禮物，數理只是參考，唸起來順口、寫起來喜歡、家人叫得親切，
              往往比任何格局都重要。
            </p>
          </section>
        )}

        <p className="text-xs text-violet-200/50 leading-relaxed bg-white/[0.03] border border-white/10 rounded-3xl p-4">
          本分析依傳統姓名學五格剖象法與 81 數理，筆劃以姓名學慣用算法為準，
          與日常書寫筆劃可能略有出入（例如「陳」作 16 劃），可於上方手動修正。
          結果僅供參考娛樂，不構成取名或改名的專業建議。
        </p>
      </div>
      <SiteFooter />
    </main>
  );
}
