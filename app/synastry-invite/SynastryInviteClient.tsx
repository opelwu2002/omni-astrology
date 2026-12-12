'use client';

/**
 * 合盤邀請頁（/synastry-invite）
 * - 無參數：發起人輸入自己生日 → 產生邀請連結（只帶生日/時間/性別，不帶姓名電話）
 * - 有合法參數：受邀者輸入自己生日 → 沿用既有合盤引擎看配對結果
 * - 參數不合法：友善提示＋改走建立自己邀請連結
 * 全部在瀏覽器運算，不經後端、不儲存任何資料。
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import { useProfileStore } from '@/store/useProfileStore';
import {
  buildInviteLink,
  computeInviteSynastry,
  parseInviteParams,
  validateBirthDate,
  validateBirthTime,
  type InviteBirth,
  type InviteSynastryOutcome,
} from '@/lib/synastryInvite';
import type { Gender } from '@/types/profile';

interface Props {
  initialParams: { d?: string; t?: string; g?: string };
}

const inputClass =
  'w-full rounded-2xl bg-[#17102e]/80 border border-purple-400/30 px-4 py-3 text-sm text-purple-50 ' +
  'placeholder:text-purple-300/40 focus:outline-none focus:border-pink-300/70 [color-scheme:dark]';
const labelClass = 'block text-xs font-bold text-purple-200 mb-1.5';
const cardClass =
  'rounded-3xl border border-pink-300/25 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5 shadow-xl shadow-purple-950/40';

interface BirthFormState {
  birthDate: string;
  birthTime: string;
  unknownTime: boolean;
  gender: Gender;
}

const emptyForm: BirthFormState = {
  birthDate: '',
  birthTime: '',
  unknownTime: false,
  gender: 'female',
};

function formToBirth(form: BirthFormState): { birth?: InviteBirth; error?: string } {
  const dateError = validateBirthDate(form.birthDate);
  if (dateError) return { error: dateError };
  const time = form.unknownTime ? '' : form.birthTime.trim();
  const timeError = validateBirthTime(time);
  if (timeError) return { error: timeError };
  return {
    birth: {
      birthDate: form.birthDate.trim(),
      birthTime: time || undefined,
      gender: form.gender,
    },
  };
}

function BirthFields({
  idPrefix,
  form,
  onChange,
}: {
  idPrefix: string;
  form: BirthFormState;
  onChange: (next: BirthFormState) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-date`}>
          出生日期
        </label>
        <input
          id={`${idPrefix}-date`}
          type="date"
          value={form.birthDate}
          max={new Date().toISOString().slice(0, 10)}
          onChange={(e) => onChange({ ...form, birthDate: e.target.value })}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-time`}>
          出生時間（可選）
        </label>
        <input
          id={`${idPrefix}-time`}
          type="time"
          value={form.birthTime}
          disabled={form.unknownTime}
          onChange={(e) => onChange({ ...form, birthTime: e.target.value })}
          className={`${inputClass} disabled:opacity-40`}
        />
        <label className="mt-2 flex items-center gap-2 text-xs text-purple-200/80 cursor-pointer">
          <input
            type="checkbox"
            checked={form.unknownTime}
            onChange={(e) => onChange({ ...form, unknownTime: e.target.checked })}
            className="accent-pink-400"
          />
          不知道出生時間（以中午估算）
        </label>
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-gender`}>
          性別（紫微大限順逆用）
        </label>
        <select
          id={`${idPrefix}-gender`}
          value={form.gender}
          onChange={(e) => onChange({ ...form, gender: e.target.value as Gender })}
          className={inputClass}
        >
          <option value="female">女</option>
          <option value="male">男</option>
        </select>
      </div>
    </div>
  );
}

export default function SynastryInviteClient({ initialParams }: Props) {
  const parsed = useMemo(() => parseInviteParams(initialParams), [initialParams]);
  const profiles = useProfileStore((state) => state.profiles);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);

  const [creatorForm, setCreatorForm] = useState<BirthFormState>(emptyForm);
  const [creatorError, setCreatorError] = useState<string | null>(null);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const [inviteeForm, setInviteeForm] = useState<BirthFormState>(emptyForm);
  const [inviteeError, setInviteeError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<InviteSynastryOutcome | null>(null);
  const creatorSectionRef = useRef<HTMLElement | null>(null);

  // 發起人模式：若已有命盤檔案，自動帶入生日（仍可修改；只在瀏覽器內，不上傳）
  useEffect(() => {
    if (parsed.status === 'ok' || prefilled) return;
    const active = profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
    if (active) {
      setCreatorForm({
        birthDate: active.birthDate,
        birthTime: active.birthTime,
        unknownTime: false,
        gender: active.gender,
      });
      setPrefilled(true);
    }
  }, [parsed.status, prefilled, profiles, activeProfileId]);

  const copyLink = async (link: string) => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = link;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateLink = () => {
    const { birth, error } = formToBirth(creatorForm);
    if (error || !birth) {
      setCreatorError(error ?? '請先填好生日。');
      setInviteLink(null);
      return;
    }
    setCreatorError(null);
    setInviteLink(buildInviteLink(window.location.origin, birth));
  };

  const handleShare = async () => {
    if (!inviteLink) return;
    const shareData = {
      title: '來跟我合盤看看我們的緣分指數',
      text: '我用 Omni-Astrology 做了我們的合盤邀請，輸入你的生日就能看到配對分數 💞',
      url: inviteLink,
    };
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // 使用者取消分享或不支援時，退回複製連結
      }
    }
    await copyLink(inviteLink);
  };

  const handleCompute = () => {
    if (parsed.status !== 'ok') return;
    const { birth, error } = formToBirth(inviteeForm);
    if (error || !birth) {
      setInviteeError(error ?? '請先填好生日。');
      setOutcome(null);
      return;
    }
    setInviteeError(null);
    try {
      setOutcome(computeInviteSynastry(parsed.inviter, birth));
    } catch {
      setInviteeError('合盤運算時出了點小狀況，請確認生日後再試一次。');
      setOutcome(null);
    }
  };

  /** 受邀者看完結果後，一鍵把自己的生日帶入發起人表單產生自己的邀請連結 */
  const handleBecomeInviter = () => {
    setCreatorForm(inviteeForm);
    setInviteLink(null);
    setCreatorError(null);
    creatorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const lineShareUrl = inviteLink
    ? `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(inviteLink)}`
    : null;

  const result = outcome?.result;

  return (
    <div className="dream-bg min-h-screen text-[#f6f1fb] flex flex-col">
      <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-14 flex-1">
        <div className="text-center mb-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascots/lineup.webp"
            alt="Omni-Astrology 吉祥物們"
            className="mx-auto mb-4 h-24 w-auto object-contain drop-shadow-[0_8px_24px_rgba(244,114,182,0.35)]"
          />
          <p className="text-xs font-bold tracking-[0.3em] text-pink-300 mb-2">✦ 雙人合盤邀請 ✦</p>
          <h1 className="text-2xl sm:text-3xl font-black leading-snug">
            {parsed.status === 'ok'
              ? '有人邀請你一起合盤 💞'
              : '產生你的合盤邀請連結'}
          </h1>
          <p className="mt-3 text-sm text-purple-200/90 leading-relaxed">
            {parsed.status === 'ok'
              ? '輸入你的生日，就能看到你們的緣分契合指數：西洋占星、八字、紫微、生命靈數四合一交叉驗證。免註冊、免費。'
              : '輸入你的生日產生專屬連結，傳給想合盤的對象；對方輸入生日後，就能看到你們的配對分數與相處重點。'}
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-xs text-pink-300 underline underline-offset-4 hover:text-pink-200"
          >
            ← 回首頁
          </Link>
        </div>

        {parsed.status === 'invalid' && (
          <section className="rounded-3xl border border-amber-300/40 bg-amber-400/10 p-5 sm:p-6 mb-5">
            <h2 className="text-sm font-bold text-amber-200 mb-1">這個邀請連結好像有點問題 🥺</h2>
            <p className="text-sm text-amber-100/90 leading-relaxed">
              {parsed.reason}
              你也可以直接在下方產生自己的合盤邀請連結，換你邀請對方。
            </p>
          </section>
        )}

        {parsed.status === 'ok' && (
          <section className={cardClass}>
            <h2 className="text-sm font-bold text-pink-200 mb-1">🌙 輸入你的生日看配對</h2>
            <p className="text-xs text-purple-200/80 mb-4 leading-relaxed">
              邀請你的人生日已藏在連結裡（不含姓名等個資）。你的生日只在這台裝置的瀏覽器裡運算，不會上傳或儲存。
            </p>
            <BirthFields idPrefix="invitee" form={inviteeForm} onChange={setInviteeForm} />
            {inviteeError && (
              <p className="mt-3 text-xs font-bold text-rose-300" role="alert">
                {inviteeError}
              </p>
            )}
            <button
              type="button"
              onClick={handleCompute}
              className="mt-5 w-full rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-fuchsia-500/30 hover:opacity-90 transition cursor-pointer"
            >
              看我們的緣分指數 💞
            </button>
          </section>
        )}

        {result && (
          <section className={cardClass} aria-live="polite">
            <div className="text-center mb-5">
              <p className="text-xs font-bold tracking-widest text-purple-300">
                邀請你的人 × 你・四合一總體緣分契合指數
              </p>
              <p className="mt-2 text-6xl font-black text-amber-200 font-mono">
                {result.overallScore}
                <span className="text-lg text-purple-300 font-bold"> / 100</span>
              </p>
              {outcome?.usedDefaultTime && (
                <p className="mt-2 text-[11px] text-purple-200/70">
                  有一方未提供出生時間，以中午 12:00 估算；出生地以台北市為基準。補上時間後結果會更準。
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              {result.scoreBreakdown.map((item) => (
                <div
                  key={item.category}
                  className="rounded-2xl bg-[#17102e]/70 border border-purple-400/25 p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-purple-100">{item.category}</span>
                    <span className="text-base font-black font-mono text-pink-300">
                      {item.score} 分
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden mb-2">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-pink-400 to-amber-300"
                      style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-purple-200/80 leading-relaxed">{item.comment}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-sm leading-relaxed">
              {(
                [
                  ['✨ 西洋占星合盤亮點', result.westernSynastryHighlights],
                  ['🔥 八字合婚與五行互動', result.baziCompatibilityHighlights],
                  ['⭐ 紫微斗數星曜互補', result.ziweiCompatibilityHighlights],
                  ['🔢 生命靈數共鳴度', result.numerologyCompatibilityHighlights],
                ] as const
              ).map(([title, highlights]) => (
                <div
                  key={title}
                  className="rounded-2xl bg-[#17102e]/60 border border-purple-400/20 p-4"
                >
                  <h3 className="text-xs font-bold text-purple-100 mb-2">{title}</h3>
                  <ul className="space-y-1.5 text-xs text-purple-100/90">
                    {highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-pink-300" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="rounded-2xl bg-gradient-to-r from-purple-500/15 to-pink-500/15 border border-pink-300/30 p-4">
                <h3 className="text-xs font-bold text-pink-200 mb-2">💌 雙人長期相處錦囊</h3>
                <p className="text-xs sm:text-sm text-purple-50/95 whitespace-pre-line">
                  {result.interactionAdvice}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleBecomeInviter}
                className="rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 px-5 py-3 text-sm font-black text-white shadow-lg shadow-fuchsia-500/30 hover:opacity-90 transition cursor-pointer"
              >
                換我邀請別人合盤 →
              </button>
              <Link
                href="/"
                className="rounded-2xl border border-purple-400/40 bg-white/5 px-5 py-3 text-center text-sm font-bold text-purple-100 hover:bg-white/10 transition"
              >
                去首頁算我的完整命盤
              </Link>
            </div>
            <p className="mt-3 text-center text-[11px] text-purple-200/70">
              想看更完整的合盤詳批？到
              <Link href="/reports" className="text-pink-300 underline underline-offset-4">
                深度報告
              </Link>
              了解即將推出的內容。
            </p>
          </section>
        )}

        <section ref={creatorSectionRef} className={cardClass}>
          <h2 className="text-sm font-bold text-pink-200 mb-1">
            💌 {parsed.status === 'ok' ? '產生我自己的合盤邀請連結' : '我的合盤邀請連結'}
          </h2>
          <p className="text-xs text-purple-200/80 mb-4 leading-relaxed">
            {prefilled && parsed.status !== 'ok'
              ? '已自動帶入你命盤檔案的生日，可直接產生連結或先修改。'
              : '填好生日後產生連結，傳給對方即可。'}
            連結只包含生日、出生時間與性別，
            <span className="font-bold text-purple-100">不包含姓名、電話等個資</span>
            ；不過拿到連結的人能看到這些參數，請只分享給信任的對象。
          </p>
          <BirthFields idPrefix="creator" form={creatorForm} onChange={setCreatorForm} />
          {creatorError && (
            <p className="mt-3 text-xs font-bold text-rose-300" role="alert">
              {creatorError}
            </p>
          )}
          <button
            type="button"
            onClick={handleCreateLink}
            className="mt-5 w-full rounded-2xl bg-gradient-to-r from-pink-500 to-violet-500 px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-fuchsia-500/30 hover:opacity-90 transition cursor-pointer"
          >
            產生邀請連結 ✨
          </button>

          {inviteLink && (
            <div className="mt-5">
              <div className="flex flex-col sm:flex-row gap-2">
                <code className="flex-1 break-all rounded-2xl bg-[#17102e]/80 border border-purple-400/30 px-4 py-3 text-xs text-purple-100">
                  {inviteLink}
                </code>
                <button
                  type="button"
                  onClick={() => copyLink(inviteLink)}
                  className="shrink-0 rounded-2xl bg-purple-600 hover:bg-purple-500 px-4 py-3 text-xs font-bold text-white transition cursor-pointer"
                >
                  {copied ? '已複製 ✓' : '複製連結'}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="rounded-2xl bg-pink-500/85 hover:bg-pink-500 px-4 py-2.5 text-xs font-bold text-white transition cursor-pointer"
                >
                  分享給對方
                </button>
                {lineShareUrl && (
                  <a
                    href={lineShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-2xl bg-[#06c755] hover:bg-[#05b34c] px-4 py-2.5 text-xs font-bold text-white transition"
                  >
                    用 LINE 分享
                  </a>
                )}
              </div>
              <p className="mt-3 text-[11px] text-purple-200/70 leading-relaxed">
                對方開啟連結、輸入生日後，就會看到你們的配對分數與相處重點。想先自己試試，
                可以把連結貼到瀏覽器新分頁，用對方的生日（或範例生日）預覽結果。
              </p>
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-purple-400/25 bg-white/5 backdrop-blur-md p-5 sm:p-6">
          <h2 className="text-sm font-bold text-purple-200 mb-3">✨ 怎麼玩？</h2>
          <ol className="space-y-2 text-sm text-purple-100/90 leading-relaxed">
            <li>
              <span className="font-bold text-amber-200">① 產生連結：</span>
              輸入你的生日，產生專屬合盤邀請連結。
            </li>
            <li>
              <span className="font-bold text-amber-200">② 傳給對方：</span>
              用 LINE、IG 或任何訊息把連結傳給想合盤的人（戀人、家人、合夥人都可以）。
            </li>
            <li>
              <span className="font-bold text-amber-200">③ 對方輸入生日：</span>
              對方開啟連結輸入生日，立刻看到四合一緣分契合指數與相處錦囊，免註冊、免費。
            </li>
          </ol>
          <p className="mt-4 text-xs text-purple-200/80 leading-relaxed">
            合盤結果基於傳統民俗統計與心理學模型，純供自我探索與休閒娛樂參考，不構成任何重大決策依據。
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
