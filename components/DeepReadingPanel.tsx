'use client';

/**
 * 五大測算「深度解讀」面板（DeepReadingPanel）
 * - 引用既有引擎算出的命盤細節（lib/deepReading.ts 組裝，不重算命盤）
 * - 問題選擇與首頁共用 store/useProfileStore 的 intent（persist 於
 *   localStorage），在這裡改選也會同步回首頁開場文案。
 * - 塔羅模組（components/divination/TarotModule）狀態封閉不外露，
 *   故塔羅頁由使用者選入自己抽到的牌與正逆位，再依問題深化解讀。
 * - 免費呈現，不新增付費牆、不改價格。
 */
import { useMemo, useState } from 'react';
import { Sparkles, Heart, Briefcase, Coins, Activity, CalendarRange, CheckCircle2 } from 'lucide-react';
import type {
  BaziChartData,
  NumerologyChartData,
  WesternAstrologyChartData,
  ZiweiChartData,
} from '@/types/astrology';
import { TAROT_MAJOR_ARCANA } from '@/data/divinationData';
import {
  useProfileStore,
  QUESTION_INTENT_LABELS,
  type QuestionIntent,
} from '@/store/useProfileStore';
import {
  buildAstrologyDeepReading,
  buildBaziDeepReading,
  buildNumerologyDeepReading,
  buildTarotDeepReading,
  buildZiweiDeepReading,
  type DeepReading,
  type DrawnTarotCard,
} from '@/lib/deepReading';

export type DeepReadingService = 'ziwei' | 'bazi' | 'astrology' | 'tarot' | 'life-number';

interface Props {
  service: DeepReadingService;
  ziwei?: ZiweiChartData | null;
  bazi?: BaziChartData | null;
  western?: WesternAstrologyChartData | null;
  numerology?: NumerologyChartData | null;
  gender?: 'male' | 'female' | null;
}

const INTENT_ICONS: Record<QuestionIntent, typeof Heart> = {
  love: Heart,
  career: Briefcase,
  wealth: Coins,
  health: Activity,
  year: CalendarRange,
};

const TAROT_POSITIONS = ['過去・因緣根基', '現在・核心處境', '未來・動態走向'];

export default function DeepReadingPanel({
  service,
  ziwei,
  bazi,
  western,
  numerology,
  gender,
}: Props) {
  const intent = useProfileStore((state) => state.intent);
  const setIntent = useProfileStore((state) => state.setIntent);

  // 塔羅：使用者選入抽到的牌（第 1 張為主要牌，第 2、3 張可留空）
  const [tarotPicks, setTarotPicks] = useState<{ cardId: string; reversed: boolean }[]>([
    { cardId: '', reversed: false },
    { cardId: '', reversed: false },
    { cardId: '', reversed: false },
  ]);

  const reading: DeepReading | null = useMemo(() => {
    if (service === 'ziwei' && ziwei) return buildZiweiDeepReading(ziwei, intent);
    if (service === 'bazi' && bazi) return buildBaziDeepReading(bazi, gender ?? null, intent);
    if (service === 'astrology' && western) return buildAstrologyDeepReading(western, intent);
    if (service === 'life-number' && numerology)
      return buildNumerologyDeepReading(numerology, intent);
    if (service === 'tarot') {
      const picked = tarotPicks
        .map((pick, idx) => ({ pick, idx }))
        .filter(({ pick }) => pick.cardId !== '');
      const drawn: DrawnTarotCard[] = picked.map(({ pick, idx }) => {
        const card =
          TAROT_MAJOR_ARCANA.find((c) => String(c.id) === pick.cardId) ||
          TAROT_MAJOR_ARCANA[0];
        return {
          card,
          isReversed: pick.reversed,
          positionLabel:
            picked.length === 1 ? '當下靈魂啟示' : TAROT_POSITIONS[idx],
        };
      });
      return buildTarotDeepReading(drawn, intent);
    }
    return null;
  }, [service, ziwei, bazi, western, numerology, gender, intent, tarotPicks]);

  // 命盤類服務還沒有資料（未建檔）時不顯示，避免空面板
  if (service !== 'tarot' && !reading) return null;

  return (
    <section
      aria-label="深度解讀"
      className="bg-gradient-to-b from-fuchsia-400/10 via-white/[0.04] to-amber-300/[0.06] border border-fuchsia-300/30 rounded-3xl p-4 sm:p-6 shadow-[0_8px_32px_rgba(217,70,239,0.12)]"
    >
      <div className="flex items-start gap-3">
        <img
          src="/mascots/star-spirit.webp"
          alt=""
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl shrink-0"
        />
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-pink-300" />
            深度解讀：從你的命盤細節說起
          </h2>
          <p className="text-xs text-violet-200/70 mt-1 leading-relaxed">
            以下每一段都引用你實際命盤算出的星曜、宮位與數字；先選你最想問的問題，重點與建議會跟著換。
          </p>
        </div>
      </div>

      {/* 問題選擇（與首頁共用 intent） */}
      <div className="flex flex-wrap gap-2 mt-4" role="group" aria-label="你最想問的問題">
        {(Object.keys(QUESTION_INTENT_LABELS) as QuestionIntent[]).map((key) => {
          const Icon = INTENT_ICONS[key];
          const active = intent === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => setIntent(active ? null : key)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-md shadow-fuchsia-500/30'
                  : 'bg-white/5 text-violet-200/80 border border-white/15 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {QUESTION_INTENT_LABELS[key]}
            </button>
          );
        })}
      </div>

      {/* 塔羅選牌（抽牌狀態在塔羅模組內，這裡選入你抽到的牌） */}
      {service === 'tarot' && (
        <div className="mt-4 bg-[#17102e]/70 border border-white/10 rounded-2xl p-3 sm:p-4">
          <p className="text-xs font-bold text-pink-200">
            抽完牌了嗎？選入你抽到的牌，依你問的問題深化解讀
          </p>
          <p className="text-[11px] text-violet-200/60 mt-0.5">
            單張牌陣只選第 1 張；三張牌陣依過去／現在／未來順序選入。
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3">
            {tarotPicks.map((pick, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  aria-label={`第 ${idx + 1} 張牌`}
                  value={pick.cardId}
                  onChange={(e) =>
                    setTarotPicks((prev) =>
                      prev.map((p, i) =>
                        i === idx ? { ...p, cardId: e.target.value } : p,
                      ),
                    )
                  }
                  className="flex-1 min-w-0 bg-[#241a45] border border-white/15 text-pink-100 text-xs rounded-full px-3 py-2 focus:outline-none focus:border-pink-300"
                >
                  <option value="">{idx === 0 ? '選你抽到的牌…' : '（可留空）'}</option>
                  {TAROT_MAJOR_ARCANA.map((card) => (
                    <option key={card.id} value={String(card.id)}>
                      {card.symbol} {card.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-pressed={pick.reversed}
                  disabled={pick.cardId === ''}
                  onClick={() =>
                    setTarotPicks((prev) =>
                      prev.map((p, i) =>
                        i === idx ? { ...p, reversed: !p.reversed } : p,
                      ),
                    )
                  }
                  className={`shrink-0 px-3 py-2 rounded-full text-xs font-bold transition ${
                    pick.cardId === ''
                      ? 'bg-white/5 text-violet-200/30 cursor-not-allowed'
                      : pick.reversed
                        ? 'bg-amber-400/20 text-amber-200 border border-amber-300/40 cursor-pointer'
                        : 'bg-emerald-400/15 text-emerald-200 border border-emerald-300/30 cursor-pointer'
                  }`}
                >
                  {pick.reversed ? '逆位' : '正位'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {reading ? (
        <div className="mt-5 space-y-4">
          <div>
            <p className="text-sm sm:text-base font-extrabold bg-gradient-to-r from-pink-200 via-violet-200 to-amber-100 bg-clip-text text-transparent">
              {reading.headline}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {reading.citations.map((cite) => (
                <span
                  key={cite}
                  className="px-2.5 py-1 rounded-full bg-[#17102e]/80 border border-fuchsia-300/25 text-[11px] text-violet-100"
                >
                  {cite}
                </span>
              ))}
            </div>
          </div>

          {reading.sections.map((section) => (
            <article
              key={section.title}
              className="bg-white/[0.04] border border-white/10 rounded-2xl p-4"
            >
              <h3 className="text-sm font-bold text-pink-200">{section.title}</h3>
              <p className="text-xs sm:text-sm text-violet-100/90 leading-relaxed mt-1.5">
                {section.body}
              </p>
            </article>
          ))}

          <article className="bg-gradient-to-r from-pink-500/15 via-[#241a45] to-violet-500/15 border border-pink-300/40 rounded-2xl p-4">
            <h3 className="text-sm font-extrabold text-white">{reading.focusTitle}</h3>
            <p className="text-xs sm:text-sm text-violet-50/95 leading-relaxed mt-1.5">
              {reading.focusBody}
            </p>
          </article>

          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4">
            <h3 className="text-sm font-bold text-amber-200">這週就做這三件小事</h3>
            <ul className="mt-2 space-y-2">
              {reading.actions.map((action) => (
                <li
                  key={action}
                  className="flex items-start gap-2 text-xs sm:text-sm text-violet-100/90 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-xs text-violet-200/70 leading-relaxed">
          先在上方抽一張牌，再把牌選進來，這裡就會依你問的問題給出深化解讀與行動建議。
        </p>
      )}
    </section>
  );
}
