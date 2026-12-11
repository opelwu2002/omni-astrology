'use client';

/**
 * 四大神聖線上占卜總控視圖 (DivinationView)
 * 包含：
 * 1. 儀式感心法引導（深呼吸、定心默念）
 * 2. 免費免登入先玩一次：四大占卜（塔羅牌、民間擲筊、文鳥鳥卦、易經米卦）
 *    全部開放給未登入訪客；註冊只用來保存占卜結果（第一階段 1-3、1-4）
 * 3. 塔羅牌、民間擲杯、文鳥鳥卦、易經米卦四大子模組切換
 */
import React, { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import TarotModule from './TarotModule';
import BwaBweiModule from './BwaBweiModule';
import BirdDivinationModule from './BirdDivinationModule';
import RiceDivinationModule from './RiceDivinationModule';
import {
  Sparkles,
  Layers,
  Flame,
  Feather,
  Compass,
  UserPlus,
  Heart,
  Wind,
  X,
} from 'lucide-react';

export default function DivinationView() {
  const user = useAuthStore((state) => state.user);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);

  const [activeDivinationTab, setActiveDivinationTab] = useState<
    'tarot' | 'bwabwei' | 'bird' | 'rice'
  >('tarot');

  // 占卜區下方的溫和註冊提示是否已被關閉（僅未登入＋非塔羅 Tab 顯示；
  // 塔羅 Tab 由 TarotModule 自己的抽牌後提示覆蓋，避免重複）
  const [saveHintDismissed, setSaveHintDismissed] = useState(false);

  const tabs = [
    { id: 'tarot' as const, label: '西洋塔羅牌', icon: Layers, desc: '大阿爾克那22張牌陣' },
    { id: 'bwabwei' as const, label: '民間擲筊神諭', icon: Flame, desc: '連三聖杯降籤詩' },
    { id: 'bird' as const, label: '正統文鳥鳥卦', icon: Feather, desc: '靈鳥出籠叼籤解惑' },
    { id: 'rice' as const, label: '周易易經米卦', icon: Compass, desc: '五穀推演六十四卦' },
  ];

  return (
    <div className="space-y-6">
      {/* 通用儀式感心法引導橫幅 (深呼吸定心) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 border border-purple-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl backdrop-blur-md">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[11px] font-bold flex items-center gap-1">
                <Wind className="w-3.5 h-3.5" />
                <span>神聖儀式・靜心起卦心法</span>
              </span>
              {user ? (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                  ✓ 會員免費無限次暢用
                </span>
              ) : (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">
                  ★ 免費免登入・先玩一次
                </span>
              )}
            </div>

            <h3 className="text-lg sm:text-xl font-black text-white tracking-wide">
              萬事不決問神明・以至誠通宇宙天機
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              「請微閉雙眼，緩慢深呼吸三次，專注思考您想詢問的具體問題（如工作轉折、合夥利弊、感情走向）。在心中默念您的姓名、西元出生年月日與問題三次，帶著敬意與清淨心按下占卜。」
            </p>
          </div>

          {/* 未登入：非阻擋式註冊邀請，先玩再註冊保存結果 */}
          {!user && (
            <div className="w-full md:w-auto p-4 rounded-2xl bg-gradient-to-tr from-amber-500/20 to-purple-600/20 border border-amber-400/40 text-center shrink-0 space-y-2">
              <div className="text-xs font-bold text-amber-300 flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>免費占卜・不用先註冊</span>
              </div>
              <p className="text-[11px] text-slate-300">先玩一次，喜歡再註冊保存這次的結果</p>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true, 'register')}
                className="w-full px-5 py-2.5 bg-gradient-to-r from-amber-500 via-pink-500 to-purple-600 hover:from-amber-400 hover:to-purple-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-purple-900/50 transition cursor-pointer min-h-[44px] flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-4 h-4" />
                <span>免費註冊・保存占卜結果</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 四大占卜子導航切換列 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeDivinationTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveDivinationTab(tab.id)}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-center gap-3 min-h-[44px] ${
                isActive
                  ? 'bg-purple-950/60 border-purple-400 shadow-lg shadow-purple-950/50'
                  : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div
                className={`p-2.5 rounded-xl shrink-0 transition ${
                  isActive
                    ? 'bg-gradient-to-tr from-purple-600 to-pink-600 text-white shadow-md'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-white text-xs sm:text-sm block">{tab.label}</span>
                <span className="text-[10px] text-slate-400 block mt-0.5">{tab.desc}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 核心內容區塊：四種占卜直接渲染，免登入即可使用 */}
      <div>
        {activeDivinationTab === 'tarot' && <TarotModule />}
        {activeDivinationTab === 'bwabwei' && <BwaBweiModule />}
        {activeDivinationTab === 'bird' && <BirdDivinationModule />}
        {activeDivinationTab === 'rice' && <RiceDivinationModule />}
      </div>

      {/* 溫和註冊提示：僅未登入＋非塔羅 Tab 顯示（塔羅由 TarotModule 的抽牌後提示覆蓋） */}
      {!user && activeDivinationTab !== 'tarot' && !saveHintDismissed && (
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 to-purple-600/15 border border-amber-400/30">
          <Heart className="w-5 h-5 text-amber-300 shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs text-slate-200 leading-relaxed flex-1">
            玩過一次了嗎？註冊可保存這次結果，下次回來還找得到；只需 Email 與密碼，30 秒完成。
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
  );
}
