'use client';

/**
 * 邀請頁（輕量版邀請制 3-1）
 * 全部狀態以 localStorage 為準，不接後端、不接金流。
 * 獎勵是免費占卜次數（免費進階解讀額度），不是現金。
 */
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CODE_VALID_DAYS,
  MAX_REWARD_COUNT,
  SITE_URL,
  claimErrorMessage,
  claimInviteeReward,
  getInviteLink,
  getProfileCount,
  loadReferralState,
  redeemErrorMessage,
  redeemRewardCode,
  validateCode,
  type ReferralState,
} from '@/lib/referral';

function formatDate(ms: number): string {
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

export default function InvitePageClient() {
  const [state, setState] = useState<ReferralState | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [redeemInput, setRedeemInput] = useState('');
  const [redeemMsg, setRedeemMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [claimMsg, setClaimMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [profileCount, setProfileCount] = useState(0);

  const refresh = useCallback(() => {
    setState(loadReferralState());
    setProfileCount(getProfileCount());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleClaim = () => {
    const result = claimInviteeReward();
    if (result.ok) {
      setClaimMsg({
        ok: true,
        text: `領取成功！你已獲得 1 次免費進階解讀額度（可在深層解盤「維度二」免費解鎖一次）。`,
      });
    } else {
      setClaimMsg({ ok: false, text: claimErrorMessage(result.reason) });
    }
    refresh();
  };

  const handleRedeem = () => {
    const input = redeemInput.trim().toUpperCase();
    if (!input) {
      setRedeemMsg({ ok: false, text: '請先輸入兌換碼。' });
      return;
    }
    const result = redeemRewardCode(input);
    if (result.ok) {
      setRedeemMsg({
        ok: true,
        text: '兌換成功！你已獲得 1 次免費進階解讀額度（可在深層解盤「維度二」免費解鎖一次）。',
      });
      setRedeemInput('');
    } else {
      setRedeemMsg({ ok: false, text: redeemErrorMessage(result.reason) });
    }
    refresh();
  };

  if (!state) {
    return (
      <div className="dream-bg min-h-screen flex items-center justify-center text-[#f6f1fb]">
        <p className="text-sm text-purple-200">載入中…</p>
      </div>
    );
  }

  const inviteLink = getInviteLink(state.myCode);
  const myCodeCheck = validateCode(state.myCode);
  const myCodeExpiresAt = myCodeCheck.valid
    ? myCodeCheck.expiresAt
    : state.myCodeCreatedAt + CODE_VALID_DAYS * 24 * 60 * 60 * 1000;
  const pendingCheck = state.pendingInviter ? validateCode(state.pendingInviter) : null;
  const pendingValid = pendingCheck?.valid === true;
  const lineShareUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(
    inviteLink,
  )}`;
  const hasNewProfileSinceInvite =
    state.inviteBaselineProfiles !== null && profileCount > state.inviteBaselineProfiles;

  return (
    <div className="dream-bg min-h-screen text-[#f6f1fb]">
      <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-14">
        {/* 標題 */}
        <div className="text-center mb-8">
          <p className="text-xs font-bold tracking-[0.3em] text-pink-300 mb-2">✦ 邀請好友 ✦</p>
          <h1 className="text-2xl sm:text-3xl font-black leading-snug">
            邀請朋友一起算，
            <br />
            雙方各得一次免費進階解讀
          </h1>
          <p className="mt-3 text-sm text-purple-200/90 leading-relaxed">
            把你的專屬連結分享給朋友，朋友完成一次測算（建立命盤或抽一次塔羅）後，
            你和朋友各得 1 次免費進階解讀額度。
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-xs text-pink-300 underline underline-offset-4 hover:text-pink-200"
          >
            ← 回首頁
          </Link>
        </div>

        {/* 我的邀請碼 */}
        <section className="rounded-3xl border border-pink-300/30 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5 shadow-xl shadow-purple-950/40">
          <h2 className="text-sm font-bold text-pink-200 mb-1">💌 我的邀請碼</h2>
          <p className="text-xs text-purple-200/80 mb-4">
            邀請碼 7 天內有效（至 {formatDate(myCodeExpiresAt)}），過期後回來這裡會自動換一組新的。
          </p>
          <div className="flex items-center justify-center gap-3 rounded-2xl bg-[#17102e]/80 border border-purple-400/30 px-4 py-4">
            <span className="text-xl sm:text-2xl font-black tracking-[0.2em] text-amber-200">
              {state.myCode}
            </span>
            <button
              type="button"
              onClick={() => copyText('code', state.myCode)}
              className="shrink-0 rounded-xl bg-pink-500/80 hover:bg-pink-500 px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              {copied === 'code' ? '已複製 ✓' : '複製代碼'}
            </button>
          </div>

          <div className="mt-4">
            <p className="text-xs text-purple-200/80 mb-1">邀請連結（貼到 LINE、IG、Threads 都可以）</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <code className="flex-1 break-all rounded-xl bg-[#17102e]/80 border border-purple-400/30 px-3 py-2.5 text-xs text-purple-100">
                {inviteLink}
              </code>
              <button
                type="button"
                onClick={() => copyText('link', inviteLink)}
                className="shrink-0 rounded-xl bg-purple-600 hover:bg-purple-500 px-4 py-2.5 text-xs font-bold text-white transition cursor-pointer"
              >
                {copied === 'link' ? '已複製 ✓' : '複製連結'}
              </button>
            </div>
            <a
              href={lineShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#06c755] hover:bg-[#05b34c] px-4 py-2.5 text-xs font-bold text-white transition"
            >
              用 LINE 分享邀請連結
            </a>
          </div>
        </section>

        {/* 邀請說明 */}
        <section className="rounded-3xl border border-purple-400/25 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5">
          <h2 className="text-sm font-bold text-purple-200 mb-3">✨ 怎麼玩？</h2>
          <ol className="space-y-2 text-sm text-purple-100/90 leading-relaxed list-none">
            <li>
              <span className="font-bold text-amber-200">① 分享連結：</span>
              把上面的邀請連結傳給朋友。
            </li>
            <li>
              <span className="font-bold text-amber-200">② 朋友完成測算：</span>
              朋友點連結進站，建立命盤或抽一次塔羅（完成一次就好，不用註冊、不用付費）。
            </li>
            <li>
              <span className="font-bold text-amber-200">③ 雙方都得獎勵：</span>
              朋友在這頁領取 1 次免費進階解讀額度，同時拿到一組獎勵兌換碼；朋友把兌換碼傳給你，你在下方兌換，也得 1 次額度。
            </li>
          </ol>
          <ul className="mt-4 space-y-1 text-xs text-purple-200/80 leading-relaxed list-disc pl-5">
            <li>獎勵是免費占卜次數（免費進階解讀額度），不是現金，也不能換錢。</li>
            <li>每人邀請獎勵上限 {MAX_REWARD_COUNT} 次，超過就不再發放。</li>
            <li>邀請碼與兌換碼都只有 7 天效期，過期就失效。</li>
            <li>
              免費額度可用在深層解盤「維度二：三大人生課題」免費解鎖一次（扣 1 次額度）；維度三、四仍須付費。
            </li>
            <li>
              輕量版說明：邀請紀錄只存在你這台裝置的瀏覽器裡（不經後端），換裝置或清除瀏覽資料就會遺失；獎勵領取以你主動確認完成測算為準。
            </li>
          </ul>
        </section>

        {/* 我的邀請進度 + 免費額度 */}
        <section className="rounded-3xl border border-amber-300/25 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5">
          <h2 className="text-sm font-bold text-amber-200 mb-3">🌟 我的邀請進度</h2>
          <div className="flex items-center gap-3 mb-2">
            <div className="flex-1 h-3 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-400 to-amber-300 transition-all"
                style={{ width: `${Math.min(100, (state.inviteCompletions / MAX_REWARD_COUNT) * 100)}%` }}
              />
            </div>
            <span className="text-sm font-black text-amber-200 whitespace-nowrap">
              已邀請 {state.inviteCompletions}/{MAX_REWARD_COUNT}
            </span>
          </div>
          <p className="text-xs text-purple-200/80 leading-relaxed">
            已邀請是指：朋友完成測算後，你成功兌換了對方給你的獎勵兌換碼的次數。
          </p>
          <div className="mt-4 rounded-2xl bg-[#17102e]/70 border border-purple-400/30 px-4 py-3 flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-purple-100">🎁 我的免費進階解讀額度</span>
            <span className="text-lg font-black text-amber-200">{state.freeDeepReads} 次</span>
          </div>
          <p className="mt-2 text-xs text-purple-200/80 leading-relaxed">
            到<Link href="/" className="text-pink-300 underline underline-offset-4">首頁</Link>
            建立命盤 → 看深層解盤「維度二」，有額度時會出現「使用免費邀請獎勵解鎖」按鈕。
          </p>
        </section>

        {/* 被邀請人領取獎勵 */}
        <section className="rounded-3xl border border-emerald-300/25 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5">
          <h2 className="text-sm font-bold text-emerald-200 mb-1">🎉 我是被邀請來的，要領獎勵</h2>
          {state.claimedInviteReward ? (
            <div>
              <p className="text-sm text-emerald-100/90 leading-relaxed">
                你已經領過邀請獎勵了（每台裝置限領一次）。你的獎勵兌換碼在下方，記得傳給邀請你的人兌換。
              </p>
              {state.myRewardCodes.length > 0 && (
                <div className="mt-3 space-y-2">
                  {state.myRewardCodes.map((code) => (
                    <div
                      key={code}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-[#17102e]/80 border border-emerald-400/30 px-4 py-3"
                    >
                      <span className="font-black tracking-[0.15em] text-emerald-200 text-sm sm:text-base">
                        {code}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(code, code)}
                        className="shrink-0 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
                      >
                        {copied === code ? '已複製 ✓' : '複製'}
                      </button>
                    </div>
                  ))}
                  <p className="text-xs text-purple-200/80 leading-relaxed">
                    請把上面這組兌換碼傳給邀請你的人（7 天內有效），他兌換後也能得 1 次免費進階解讀額度。
                  </p>
                </div>
              )}
            </div>
          ) : state.pendingInviter ? (
            <div>
              <p className="text-sm text-purple-100/90 leading-relaxed">
                你是經邀請連結進站的，邀請碼：
                <span className="font-bold text-amber-200"> {state.pendingInviter}</span>
                {pendingValid ? '（有效期內）' : '（已過期或無效）'}
              </p>
              {hasNewProfileSinceInvite && (
                <p className="mt-2 text-xs text-emerald-200 leading-relaxed">
                  ✓ 已偵測到你在進站後建立了新的命盤，可以領取獎勵。
                </p>
              )}
              {profileCount === 0 && (
                <p className="mt-2 text-xs text-purple-200/80 leading-relaxed">
                  還沒建立命盤嗎？先到<Link href="/" className="text-pink-300 underline underline-offset-4">首頁</Link>
                  建立命盤，或到<Link href="/tarot" className="text-pink-300 underline underline-offset-4">塔羅</Link>
                  抽一次牌，完成後再回來按領取。
                </p>
              )}
              <button
                type="button"
                onClick={handleClaim}
                disabled={!pendingValid}
                className="mt-4 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-40 disabled:cursor-not-allowed px-4 py-3 text-sm font-bold text-white transition cursor-pointer"
              >
                我已完成一次測算（建立命盤／抽塔羅），領取獎勵
              </button>
              <p className="mt-2 text-[11px] text-purple-200/70 leading-relaxed">
                輕量版做法：以你的確認為準。請確實完成一次測算再領取；本站目前沒有後端可以自動驗證，未來後台修好後會改為自動發放。
              </p>
              {claimMsg && (
                <p
                  className={`mt-3 rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    claimMsg.ok ? 'bg-emerald-500/20 text-emerald-200' : 'bg-rose-500/20 text-rose-200'
                  }`}
                >
                  {claimMsg.text}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-purple-100/90 leading-relaxed">
              目前沒有待領取的邀請。如果你是朋友邀請來的，請用朋友給你的邀請連結（網址裡有 ?inv= 的那個）重新進站，再回來這頁領取。
            </p>
          )}
        </section>

        {/* 兌換代碼 */}
        <section className="rounded-3xl border border-purple-400/25 bg-white/5 backdrop-blur-md p-5 sm:p-6 mb-5">
          <h2 className="text-sm font-bold text-purple-200 mb-1">🔑 兌換獎勵代碼</h2>
          <p className="text-xs text-purple-200/80 mb-4 leading-relaxed">
            朋友完成測算後會拿到一組 REWARD- 開頭的兌換碼，傳給你之後，在這裡輸入兌換，你就能得 1 次免費進階解讀額度。
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={redeemInput}
              onChange={(e) => {
                setRedeemInput(e.target.value.toUpperCase());
                setRedeemMsg(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRedeem();
              }}
              placeholder="例如：REWARD-ABC123"
              autoCapitalize="characters"
              autoCorrect="off"
              className="flex-1 rounded-xl bg-[#17102e]/80 border border-purple-400/40 px-4 py-3 text-sm tracking-wider text-purple-100 placeholder:text-purple-300/50 outline-none focus:border-pink-400"
            />
            <button
              type="button"
              onClick={handleRedeem}
              className="shrink-0 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 px-6 py-3 text-sm font-bold text-white transition cursor-pointer"
            >
              兌換
            </button>
          </div>
          {redeemMsg && (
            <p
              className={`mt-3 rounded-xl px-3 py-2 text-xs leading-relaxed ${
                redeemMsg.ok ? 'bg-emerald-500/20 text-emerald-200' : 'bg-rose-500/20 text-rose-200'
              }`}
            >
              {redeemMsg.text}
            </p>
          )}
          {state.redeemedRewardCodes.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-purple-200/80 mb-2">已兌換過的兌換碼：</p>
              <ul className="space-y-1">
                {state.redeemedRewardCodes.map((code) => (
                  <li key={code} className="text-xs text-purple-200/70 tracking-wider">
                    ✓ {code}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* 限制說明 */}
        <p className="text-center text-[11px] text-purple-200/60 leading-relaxed px-4">
          本功能為輕量版邀請制：所有邀請紀錄只保存在你的瀏覽器裡，不經過伺服器；
          獎勵是免費占卜次數，不是現金。邀請碼與兌換碼效期皆為 7 天，每人邀請獎勵上限 3 次。
          換裝置、換瀏覽器或清除瀏覽資料後，紀錄與額度將無法移轉。
          <br />
          <Link href="/" className="text-pink-300/80 underline underline-offset-4">
            回首頁免費算命
          </Link>
          {' · '}
          <Link href={SITE_URL} className="text-pink-300/80 underline underline-offset-4">
            Omni-Astrology
          </Link>
        </p>
      </main>
    </div>
  );
}
