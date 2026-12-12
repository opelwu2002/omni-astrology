'use client';

/**
 * 風水方位（八宅命卦）互動羅盤
 * 輸入出生年 + 性別 → 命卦與八方吉凶，點羅盤方位看佈置建議。
 * 純前端運算，輸入只記在本機 localStorage（方便下次打開），不上傳。
 */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import SiteFooter from '@/components/SiteFooter';
import {
  DIRECTIONS,
  STAR_INFO,
  calcMingGua,
  sortedDirections,
  type DirectionKey,
  type Gender,
  type MingGua,
  type StarName,
} from '@/lib/fengshui';

const STORAGE_KEY = 'omni-fengshui-input-v1';

const STAR_COLORS: Record<StarName, { fill: string; fillActive: string; text: string }> = {
  生氣: { fill: 'rgba(244,114,182,0.38)', fillActive: 'rgba(244,114,182,0.75)', text: '#fbcfe8' },
  天醫: { fill: 'rgba(110,231,183,0.32)', fillActive: 'rgba(110,231,183,0.65)', text: '#a7f3d0' },
  延年: { fill: 'rgba(251,191,36,0.30)', fillActive: 'rgba(251,191,36,0.62)', text: '#fde68a' },
  伏位: { fill: 'rgba(167,139,250,0.34)', fillActive: 'rgba(167,139,250,0.68)', text: '#ddd6fe' },
  禍害: { fill: 'rgba(100,116,139,0.30)', fillActive: 'rgba(100,116,139,0.60)', text: '#cbd5e1' },
  六煞: { fill: 'rgba(71,85,105,0.34)', fillActive: 'rgba(71,85,105,0.65)', text: '#cbd5e1' },
  五鬼: { fill: 'rgba(51,65,85,0.42)', fillActive: 'rgba(51,65,85,0.75)', text: '#e2e8f0' },
  絕命: { fill: 'rgba(30,41,59,0.55)', fillActive: 'rgba(30,41,59,0.85)', text: '#fda4af' },
};

/** 羅盤扇形路徑：中心 (100,100)，半徑 96，角度 0=正北、順時針 */
function sectorPath(centerAngle: number): string {
  const r = 96;
  const start = ((centerAngle - 22.5 - 90) * Math.PI) / 180;
  const end = ((centerAngle + 22.5 - 90) * Math.PI) / 180;
  const x1 = 100 + r * Math.cos(start);
  const y1 = 100 + r * Math.sin(start);
  const x2 = 100 + r * Math.cos(end);
  const y2 = 100 + r * Math.sin(end);
  return `M 100 100 L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function labelPos(angle: number, radius: number): { x: number; y: number } {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: 100 + radius * Math.cos(rad), y: 100 + radius * Math.sin(rad) };
}

export default function FengshuiClient() {
  const [yearInput, setYearInput] = useState('');
  const [gender, setGender] = useState<Gender>('female');
  const [beforeLichun, setBeforeLichun] = useState(false);
  const [gua, setGua] = useState<MingGua | null>(null);
  const [selected, setSelected] = useState<DirectionKey>('north');
  const [error, setError] = useState('');

  // 還原上次輸入（僅本機）
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        year?: string;
        gender?: Gender;
        beforeLichun?: boolean;
      };
      if (saved.year) setYearInput(saved.year);
      if (saved.gender === 'male' || saved.gender === 'female') setGender(saved.gender);
      if (typeof saved.beforeLichun === 'boolean') setBeforeLichun(saved.beforeLichun);
    } catch {
      // localStorage 不可用時靜默略過
    }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleCalc = () => {
    const year = Number(yearInput.trim());
    if (!Number.isInteger(year) || year < 1920 || year > 2035) {
      setError('請輸入正確的出生年（西元 1920–2035），例如 1995。');
      return;
    }
    const effectiveYear = beforeLichun ? year - 1 : year;
    const result = calcMingGua(effectiveYear, gender);
    if (!result) {
      setError('這個年份暫時算不出來，請確認輸入是否正確。');
      return;
    }
    setError('');
    setGua(result);
    // 預設選最吉的生氣方，讓使用者先看到好消息
    const shengqi = DIRECTIONS.find((d) => result.starsByDirection[d.key] === '生氣');
    if (shengqi) setSelected(shengqi.key);
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ year: yearInput.trim(), gender, beforeLichun }),
      );
    } catch {
      // 儲存失敗不影響使用
    }
  };

  const selectedDir = DIRECTIONS.find((d) => d.key === selected) ?? DIRECTIONS[0];
  const selectedStar = gua ? STAR_INFO[gua.starsByDirection[selected]] : null;
  const ranked = useMemo(() => (gua ? sortedDirections(gua) : []), [gua]);
  const goodDirs = ranked.filter((r) => r.star.auspicious);
  const badDirs = ranked.filter((r) => !r.star.auspicious);

  return (
    <div className="dream-bg min-h-screen flex flex-col text-[#f6f1fb]">
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14 flex-1">
        {/* 標題 */}
        <div className="text-center mb-8">
          <Image
            src="/mascots/zodiac-earth.webp"
            alt="土象星座吉祥物陪你看風水方位"
            width={112}
            height={112}
            className="w-28 h-auto mx-auto rounded-3xl mb-4"
          />
          <p className="text-xs font-bold tracking-[0.3em] text-pink-300 mb-2">✦ 風水方位 ✦</p>
          <h1 className="text-2xl sm:text-3xl font-black leading-snug">
            你的命卦吉方在哪裡？
            <br />
            八宅羅盤一次看懂
          </h1>
          <p className="mt-3 text-sm text-purple-200/90 leading-relaxed">
            輸入出生年與性別，算出你的命卦（東四命／西四命）與八個方位的吉凶，
            床位、書桌、大門、財位怎麼擺，點羅盤就告訴你。
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-xs text-pink-300 underline underline-offset-4 hover:text-pink-200"
          >
            ← 回首頁
          </Link>
        </div>

        {/* 輸入區 */}
        <section className="rounded-3xl border border-pink-300/30 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5 shadow-xl shadow-purple-950/40">
          <h2 className="text-sm font-bold text-pink-200 mb-4">🧭 輸入你的出生資料</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="flex-1">
              <span className="block text-xs text-purple-200/80 mb-1.5">出生年（西元）</span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="例如 1995"
                value={yearInput}
                onChange={(e) => setYearInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCalc();
                }}
                className="w-full rounded-2xl bg-[#17102e]/80 border border-purple-400/30 px-4 py-3 text-base text-white placeholder:text-purple-300/40 outline-none focus:border-pink-300/70"
              />
            </label>
            <div className="flex-1">
              <span className="block text-xs text-purple-200/80 mb-1.5">性別（八宅男女算法不同）</span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { value: 'female', label: '女生 ♀' },
                    { value: 'male', label: '男生 ♂' },
                  ] as { value: Gender; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setGender(opt.value)}
                    className={`rounded-2xl px-4 py-3 text-sm font-bold transition cursor-pointer border ${
                      gender === opt.value
                        ? 'bg-pink-500/80 border-pink-300/60 text-white'
                        : 'bg-[#17102e]/80 border-purple-400/30 text-purple-200 hover:border-pink-300/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <label className="mt-3 flex items-start gap-2 text-xs text-purple-200/80 leading-relaxed cursor-pointer">
            <input
              type="checkbox"
              checked={beforeLichun}
              onChange={(e) => setBeforeLichun(e.target.checked)}
              className="mt-0.5 accent-pink-400"
            />
            <span>
              我的生日在立春（約 2 月 4 日）之前
              <span className="text-purple-300/60">——八宅以立春分年，勾選後會以前一年計算。</span>
            </span>
          </label>
          {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}
          <button
            type="button"
            onClick={handleCalc}
            className="mt-4 w-full rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 px-4 py-3.5 text-sm font-black text-white transition cursor-pointer shadow-lg shadow-pink-950/40"
          >
            ✨ 看我的吉方羅盤
          </button>
          <p className="mt-3 text-[11px] text-purple-300/60 leading-relaxed">
            輸入只會記在你自己的裝置（localStorage），方便下次打開，不會上傳。
          </p>
        </section>

        {gua && selectedStar && (
          <>
            {/* 命卦結果 */}
            <section className="rounded-3xl border border-amber-300/30 bg-gradient-to-br from-fuchsia-400/10 via-white/5 to-amber-300/10 backdrop-blur-md p-5 sm:p-6 mb-5 text-center">
              <p className="text-xs text-purple-200/80 mb-1">你的命卦是</p>
              <p className="text-3xl font-black">
                {gua.trigram}卦
                <span className="text-lg text-amber-200 ml-2">
                  {gua.group}・{gua.element}・本命方{gua.directionLabel}
                </span>
              </p>
              <p className="mt-2 text-sm text-purple-100/90 leading-relaxed">{gua.personality}</p>
              <p className="mt-3 text-xs leading-relaxed">
                <span className="text-emerald-300 font-bold">吉方：</span>
                {goodDirs.map((r) => `${r.dir.label}（${r.star.name}）`).join('、')}
                <br />
                <span className="text-rose-300 font-bold">宜避開：</span>
                {badDirs.map((r) => `${r.dir.label}（${r.star.name}）`).join('、')}
              </p>
            </section>

            {/* 互動羅盤 */}
            <section className="rounded-3xl border border-purple-400/25 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5">
              <h2 className="text-sm font-bold text-purple-200 mb-1">🌸 點一個方位，看佈置建議</h2>
              <p className="text-xs text-purple-200/70 mb-4">
                粉、綠、金、紫是吉方；灰色系是宜避開的方位。羅盤上方為正北。
              </p>
              <div className="mx-auto w-full max-w-sm">
                <svg viewBox="0 0 200 200" className="w-full h-auto" role="group" aria-label="八宅方位羅盤">
                  {DIRECTIONS.map((dir) => {
                    const starName = gua.starsByDirection[dir.key];
                    const colors = STAR_COLORS[starName];
                    const isActive = selected === dir.key;
                    const dirPos = labelPos(dir.angle, 82);
                    const starPos = labelPos(dir.angle, 62);
                    return (
                      <g
                        key={dir.key}
                        onClick={() => setSelected(dir.key)}
                        className="cursor-pointer"
                        role="button"
                        aria-label={`${dir.label}方 ${starName}`}
                      >
                        <path
                          d={sectorPath(dir.angle)}
                          fill={isActive ? colors.fillActive : colors.fill}
                          stroke={isActive ? '#f9a8d4' : 'rgba(255,255,255,0.25)'}
                          strokeWidth={isActive ? 1.6 : 0.8}
                          className="transition-all"
                        />
                        <text
                          x={dirPos.x}
                          y={dirPos.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize="10"
                          fontWeight="800"
                          fill="#ffffff"
                        >
                          {dir.label}
                        </text>
                        <text
                          x={starPos.x}
                          y={starPos.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize="8.5"
                          fontWeight="700"
                          fill={colors.text}
                        >
                          {starName}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="100" cy="100" r="34" fill="#241a45" stroke="rgba(249,168,212,0.5)" strokeWidth="1.2" />
                  <text x="100" y="92" textAnchor="middle" fontSize="15" fontWeight="900" fill="#fde68a">
                    {gua.trigram}卦
                  </text>
                  <text x="100" y="107" textAnchor="middle" fontSize="8.5" fill="#ddd6fe">
                    {gua.group}
                  </text>
                  <text x="100" y="119" textAnchor="middle" fontSize="7.5" fill="#c4b5fd">
                    本命方・{gua.directionLabel}
                  </text>
                </svg>
              </div>

              {/* 方位快捷按鈕（手機好點、鍵盤可達） */}
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {DIRECTIONS.map((dir) => {
                  const starName = gua.starsByDirection[dir.key];
                  const good = STAR_INFO[starName].auspicious;
                  return (
                    <button
                      key={dir.key}
                      type="button"
                      onClick={() => setSelected(dir.key)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer border ${
                        selected === dir.key
                          ? 'bg-pink-500/85 border-pink-300/70 text-white'
                          : good
                            ? 'bg-white/5 border-emerald-300/30 text-emerald-200 hover:border-emerald-300/60'
                            : 'bg-white/5 border-slate-400/30 text-slate-300 hover:border-slate-300/60'
                      }`}
                    >
                      {dir.label}・{starName}
                    </button>
                  );
                })}
              </div>

              {/* 選中方位說明 */}
              <div className="mt-5 rounded-2xl bg-[#17102e]/80 border border-purple-400/25 p-4 sm:p-5">
                <p className="text-base font-black">
                  {selectedDir.label}方（{selectedDir.trigram}・{selectedDir.element}）—
                  <span className={selectedStar.auspicious ? 'text-emerald-300' : 'text-rose-300'}>
                    {' '}
                    {selectedStar.name}方
                  </span>
                </p>
                <p className="text-xs font-bold text-amber-200 mt-1">{selectedStar.theme}</p>
                <p className="text-sm text-purple-100/90 leading-relaxed mt-2">
                  {selectedStar.description}
                </p>
                <ul className="mt-3 space-y-2 text-sm text-purple-100/90 leading-relaxed">
                  <li>🛏️ <span className="font-bold text-pink-200">床位：</span>{selectedStar.layout.bed}</li>
                  <li>🪑 <span className="font-bold text-pink-200">書桌：</span>{selectedStar.layout.desk}</li>
                  <li>🚪 <span className="font-bold text-pink-200">大門：</span>{selectedStar.layout.door}</li>
                  <li>💰 <span className="font-bold text-pink-200">財位：</span>{selectedStar.layout.wealth}</li>
                </ul>
              </div>
            </section>

            {/* 快速佈置懶人包 */}
            <section className="rounded-3xl border border-purple-400/25 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5">
              <h2 className="text-sm font-bold text-purple-200 mb-3">🏡 你的佈置懶人包</h2>
              <ul className="space-y-2 text-sm text-purple-100/90 leading-relaxed">
                <li>
                  💰 <span className="font-bold text-amber-200">財位／衝事業：</span>
                  優先{goodDirs[0].dir.label}方（生氣），書桌與存錢小物放這邊。
                </li>
                <li>
                  🛏️ <span className="font-bold text-amber-200">床位／養身體：</span>
                  優先{goodDirs[1].dir.label}方（天醫），床頭朝向這個方向。
                </li>
                <li>
                  💕 <span className="font-bold text-amber-200">感情／人際：</span>
                  {goodDirs[2].dir.label}方（延年）適合雙人床與溝通型工作桌。
                </li>
                <li>
                  🧹 <span className="font-bold text-amber-200">宜避開：</span>
                  {badDirs.map((r) => r.dir.label).join('、')}方留給浴室、儲藏與收納，
                  保持整潔明亮即可，不用為了風水大搬家。
                </li>
              </ul>
              <p className="mt-3 text-xs text-purple-200/70 leading-relaxed">
                小提醒：同住家人命卦可能不同，臥室以睡的人為主、客廳與大門以一家之主為主，
                喬不攏時先顧採光、通風與動線，住得舒服最重要。
              </p>
            </section>
          </>
        )}

        <p className="text-center text-[11px] text-purple-300/60 leading-relaxed px-2">
          本頁依傳統八宅派命卦公式計算，僅供民俗參考與居家佈置靈感，
          不構成醫療、投資或重大人生決策建議；實際格局請以採光、通風、安全與個人舒適為優先。
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
