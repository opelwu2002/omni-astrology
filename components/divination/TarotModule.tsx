'use client';

/**
 * 塔羅牌神聖占卜模組 (TarotModule)
 * 支援大阿爾克那 22 張牌、單張啟示 / 三張時間之流牌陣、正逆位判定
 * 整合消費者心理學三層解讀交付架構
 */
import React, { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { TAROT_MAJOR_ARCANA, TarotCard } from '@/data/divinationData';
import {
  Sparkles,
  RefreshCw,
  Eye,
  Compass,
  Zap,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  UserPlus,
  X,
} from 'lucide-react';

interface DrawnCard {
  card: TarotCard;
  isReversed: boolean;
  positionLabel: string;
}

export default function TarotModule() {
  const user = useAuthStore((state) => state.user);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);

  const [spreadType, setSpreadType] = useState<'single' | 'three'>('single');
  const [isShuffling, setIsShuffling] = useState(false);
  const [drawnCards, setDrawnCards] = useState<DrawnCard[]>([]);
  const [revealedIndex, setRevealedIndex] = useState<number[]>([]);
  // 抽牌後溫和註冊提示是否已被關閉（僅未登入時顯示；同時覆蓋獨立 /tarot 頁與首頁 Tab）
  const [saveHintDismissed, setSaveHintDismissed] = useState(false);

  // 抽牌處理：先洗牌 0.9 秒，洗好後牌面朝下，點選才翻牌（翻牌前不洩漏牌面）
  const handleDraw = () => {
    setIsShuffling(true);
    setDrawnCards([]);
    setRevealedIndex([]);

    setTimeout(() => {
      // 隨機打亂 22 張牌
      const shuffled = [...TAROT_MAJOR_ARCANA].sort(() => Math.random() - 0.5);

      if (spreadType === 'single') {
        const picked = shuffled[0];
        const isReversed = Math.random() < 0.35; // 35% 逆位機率
        setDrawnCards([
          {
            card: picked,
            isReversed,
            positionLabel: '當下靈魂啟示',
          },
        ]);
      } else {
        const positions = ['過去・因緣根基', '現在・核心處境', '未來・動態走向'];
        const selected = shuffled.slice(0, 3).map((card, idx) => ({
          card,
          isReversed: Math.random() < 0.35,
          positionLabel: positions[idx],
        }));
        setDrawnCards(selected);
      }
      // 牌先朝下，等待使用者點選翻牌
      setRevealedIndex([]);
      setIsShuffling(false);
    }, 900);
  };

  // 點選單張牌翻面
  const handleFlip = (idx: number) => {
    setRevealedIndex((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  // 一次翻開全部
  const handleRevealAll = () => {
    setRevealedIndex(drawnCards.map((_, i) => i));
  };

  return (
    <div className="space-y-6">
      {/* 牌陣選擇與抽牌觸發列 */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-3xl bg-white/[0.05] border border-fuchsia-300/30">
        <div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-pink-300" />
            <span>西洋大阿爾克那・神聖塔羅解碼</span>
          </h4>
          <p className="text-xs text-violet-200/70 mt-0.5">
            22 張原型心靈符號，隨機抽取正逆位，洞察潛意識深層指引
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="bg-[#17102e] p-1 rounded-full border border-white/10 text-xs flex-1 sm:flex-initial flex">
            <button
              type="button"
              onClick={() => {
                setSpreadType('single');
                setDrawnCards([]);
                setRevealedIndex([]);
              }}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-full font-medium transition cursor-pointer min-h-[44px] sm:min-h-0 flex items-center justify-center ${
                spreadType === 'single'
                  ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-sm'
                  : 'text-violet-200/70 hover:text-white'
              }`}
            >
              單張啟示
            </button>
            <button
              type="button"
              onClick={() => {
                setSpreadType('three');
                setDrawnCards([]);
                setRevealedIndex([]);
              }}
              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-full font-medium transition cursor-pointer min-h-[44px] sm:min-h-0 flex items-center justify-center ${
                spreadType === 'three'
                  ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-sm'
                  : 'text-violet-200/70 hover:text-white'
              }`}
            >
              三張時間之流
            </button>
          </div>

          <button
            type="button"
            onClick={handleDraw}
            disabled={isShuffling}
            className="px-5 py-2.5 bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 text-white font-bold text-xs rounded-full shadow-lg shadow-fuchsia-500/30 transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 min-h-[44px] shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isShuffling ? 'animate-spin' : ''}`} />
            <span>{isShuffling ? '洗牌中...' : drawnCards.length > 0 ? '重新洗牌占卜' : '開始抽牌解惑'}</span>
          </button>
        </div>
      </div>

      {/* 牌面展示區 */}
      {isShuffling ? (
        <div className="p-12 text-center rounded-3xl bg-[#17102e]/60 border border-white/15 border-dashed overflow-hidden">
          {/* 洗牌動畫：5 張牌背左右交錯橫移洗切 */}
          <div className="flex items-center justify-center gap-2 mb-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`w-14 h-20 rounded-xl border-2 border-fuchsia-300/50 bg-gradient-to-b from-fuchsia-500/40 via-[#2a1650] to-[#17102e] shadow-lg flex items-center justify-center ${
                  i % 2 === 0 ? 'animate-shuffle-left' : 'animate-shuffle-right'
                }`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <span className="text-pink-200 text-lg">✦</span>
              </div>
            ))}
          </div>
          <h5 className="text-sm font-bold text-slate-300">洗牌中…牌正在交錯洗切</h5>
          <p className="text-xs text-violet-200/50 mt-1 max-w-md mx-auto">
            洗好後牌會面朝下，點選一張牌即可翻開查看。
          </p>
        </div>
      ) : drawnCards.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-[#17102e]/60 border border-white/15 border-dashed">
          <img
            src="/mascots/divination-tarot.webp"
            alt="塔羅貓頭鷹吉祥物"
            className="w-16 h-16 rounded-2xl object-cover mx-auto mb-3"
          />
          <h5 className="text-sm font-bold text-slate-300">牌卡已就位，靜待您的專注意念</h5>
          <p className="text-xs text-violet-200/50 mt-1 max-w-md mx-auto">
            請依據上方引導完成深呼吸定心，點擊「開始抽牌解惑」，由宇宙同步性共振為您揭開牌面。
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 未全部翻開時：一次翻開全部 */}
          {revealedIndex.length < drawnCards.length && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleRevealAll}
                className="px-5 py-2 bg-white/[0.06] hover:bg-white/[0.12] border border-fuchsia-300/40 text-fuchsia-200 font-bold text-xs rounded-full transition cursor-pointer min-h-[40px]"
              >
                全部翻開
              </button>
            </div>
          )}

          <div
            className={`grid gap-4 ${
              drawnCards.length === 1 ? 'grid-cols-1 max-w-md mx-auto' : 'grid-cols-1 md:grid-cols-3'
            }`}
          >
            {drawnCards.map((item, idx) => {
              const interpretation = item.isReversed ? item.card.reversed : item.card.upright;
              const isRevealed = revealedIndex.includes(idx);

              return (
                <div
                  key={idx}
                  className="bg-white/[0.05] border border-fuchsia-300/40 rounded-3xl p-5 shadow-xl flex flex-col justify-between space-y-4 hover:border-pink-300 transition"
                >
                  {/* 牌陣位置標籤 */}
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800/60">
                      {item.positionLabel}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        !isRevealed
                          ? 'bg-slate-800/60 text-slate-300 border border-slate-700/60'
                          : item.isReversed
                          ? 'bg-rose-950/60 text-rose-300 border border-rose-800/60'
                          : 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60'
                      }`}
                    >
                      {!isRevealed
                        ? '未翻開'
                        : item.isReversed
                        ? '▼ 逆位 (Reversed)'
                        : '▲ 正位 (Upright)'}
                    </span>
                  </div>

                  {/* 牌卡 3D 翻牌區：點選翻面，翻牌前只顯示牌背 */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleFlip(idx)}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && !isRevealed) {
                        handleFlip(idx);
                      }
                    }}
                    title={isRevealed ? '已翻開' : '點擊翻牌'}
                    className={`tarot-flip ${isRevealed ? 'flipped' : 'cursor-pointer'}`}
                  >
                    <div className="tarot-flip-inner">
                      {/* 牌背 */}
                      <div className="tarot-face h-48 flex flex-col items-center justify-center gap-2 py-4 bg-gradient-to-b from-fuchsia-500/25 via-[#2a1650] to-[#17102e] rounded-3xl border border-fuchsia-300/30 text-center">
                        <img
                          src="/mascots/divination-tarot.webp"
                          alt="塔羅貓頭鷹"
                          className="w-12 h-12 rounded-xl object-cover"
                        />
                        <div className="text-xs font-black tracking-[0.3em] text-pink-200">
                          ✦ 塔羅 ✦
                        </div>
                        <div className="text-[10px] text-violet-200/60">點我翻牌</div>
                      </div>

                      {/* 牌面（翻開後顯示） */}
                      <div className="tarot-face tarot-face-back absolute inset-0 h-48 flex flex-col items-center justify-center py-4 bg-gradient-to-b from-fuchsia-400/15 to-[#17102e] rounded-3xl border border-fuchsia-300/20 text-center">
                        <div
                          className={`text-5xl mb-2 transition-transform duration-500 ${
                            item.isReversed ? 'rotate-180' : ''
                          }`}
                        >
                          {item.card.symbol}
                        </div>
                        <div className="font-mono text-[10px] text-pink-300">
                          NO. {item.card.id}・{item.card.nameEn}
                        </div>
                        <div className="text-lg font-black text-white mt-0.5">{item.card.name}</div>
                        <div className="text-xs text-amber-300 font-semibold mt-1">
                          {interpretation.title}
                        </div>

                        {/* 關鍵字標籤 */}
                        <div className="flex flex-wrap justify-center gap-1.5 mt-3">
                          {interpretation.keywords.map((kw, kidx) => (
                            <span
                              key={kidx}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-violet-100"
                            >
                              #{kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 三層解讀結構：翻開後才顯示 */}
                  {isRevealed ? (
                    <div className="space-y-3 text-xs">
                      {/* 1. 當前能量鏡像 */}
                      <div className="p-3 rounded-2xl bg-fuchsia-400/10 border border-fuchsia-300/20 space-y-1">
                        <span className="font-bold text-purple-300 flex items-center gap-1 text-[11px]">
                          <Eye className="w-3.5 h-3.5" />
                          <span>【當前能量鏡像】</span>
                        </span>
                        <p className="text-slate-300 leading-relaxed">{interpretation.energyMirror}</p>
                      </div>

                      {/* 2. 盲點與因果提醒 */}
                      <div className="p-3 rounded-2xl bg-amber-300/10 border border-amber-300/20 space-y-1">
                        <span className="font-bold text-amber-300 flex items-center gap-1 text-[11px]">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>【盲點與因果提醒】</span>
                        </span>
                        <p className="text-slate-300 leading-relaxed">{interpretation.blindSpot}</p>
                      </div>

                      {/* 3. 具體破局指引 */}
                      <div className="p-3 rounded-2xl bg-emerald-300/10 border border-emerald-300/20 space-y-1">
                        <span className="font-bold text-emerald-300 flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>【具體破局指引（當週行動）】</span>
                        </span>
                        <p className="text-slate-300 leading-relaxed">{interpretation.actionAdvice}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-violet-200/50 text-center py-2">
                      點擊上方牌卡翻開，查看這張牌的解讀
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* 溫和註冊提示：僅未登入、抽牌後、未關閉時顯示 */}
          {!user && !saveHintDismissed && (
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 to-purple-600/15 border border-amber-400/30">
              <Sparkles className="w-5 h-5 text-amber-300 shrink-0 mt-0.5 sm:mt-0" />
              <p className="text-xs text-slate-200 leading-relaxed flex-1">
                喜歡這次的結果嗎？註冊可保存這次結果，下次回來還找得到；只需 Email 與密碼，30 秒完成。
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true, 'register')}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-bold text-xs rounded-xl shadow-lg transition cursor-pointer min-h-[40px] flex items-center gap-1.5"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>免費註冊</span>
                </button>
                <button
                  type="button"
                  aria-label="關閉提示"
                  onClick={() => setSaveHintDismissed(true)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
