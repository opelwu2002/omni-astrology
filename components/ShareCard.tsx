'use client';

/**
 * 分享卡元件（ShareCard）
 * - 直式 3:4 夢幻粉彩卡片，含站名 Omni-Astrology 與網址
 *   omni-astrology.vercel.app，適合截圖分享到 IG／LINE／限動。
 * - 支援：下載圖片（既有 html-to-image）、複製分享文字、
 *   Web Share API（navigator.share，不支援時 fallback 複製連結）。
 * - 純前端，無新增套件、無 API。
 */
import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Copy, Share2, Check } from 'lucide-react';

export interface ShareCardScore {
  label: string;
  value: number; // 0~100
}

interface Props {
  title: string;
  subtitle?: string;
  keyword?: string;
  scores?: ShareCardScore[];
  highlights?: string[];
  quote?: string;
  mascotSrc?: string;
  /** 複製／分享用的文字（不含網址亦可，元件會附上連結） */
  shareText: string;
  shareUrl?: string;
  fileName?: string;
}

const SITE_LABEL = 'Omni-Astrology';
const SITE_URL_LABEL = 'omni-astrology.vercel.app';

export default function ShareCard({
  title,
  subtitle,
  keyword,
  scores,
  highlights,
  quote,
  mascotSrc = '/mascots/star-spirit.webp',
  shareText,
  shareUrl = 'https://omni-astrology.vercel.app/daily',
  fileName = 'omni-astrology-card.png',
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const flashStatus = (text: string) => {
    setStatus(text);
    window.setTimeout(() => setStatus(null), 2500);
  };

  const copyText = async (text: string, okMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flashStatus(okMessage);
    } catch {
      flashStatus('複製失敗，請長按選取文字手動複製');
    }
  };

  const handleDownload = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#241a45',
      });
      const link = document.createElement('a');
      link.download = fileName;
      link.href = dataUrl;
      link.click();
      flashStatus('圖片已下載，去分享吧');
    } catch {
      flashStatus('下載失敗，可以直接截圖這張卡分享');
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    const fullText = `${shareText}\n${shareUrl}`;
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ title, text: shareText, url: shareUrl });
        return;
      } catch {
        // 使用者取消或分享失敗時，退回複製連結
      }
    }
    await copyText(fullText, '已複製分享文字與連結');
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      {/* 卡片本體（3:4 直式） */}
      <div
        ref={cardRef}
        className="relative w-full aspect-[3/4] rounded-[2rem] overflow-hidden border border-fuchsia-300/40 shadow-[0_16px_48px_rgba(217,70,239,0.25)]"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 15% 0%, rgba(244,114,182,0.35), transparent 70%), radial-gradient(ellipse 80% 50% at 85% 10%, rgba(167,139,250,0.4), transparent 70%), radial-gradient(ellipse 70% 45% at 50% 105%, rgba(110,231,183,0.22), transparent 70%), linear-gradient(165deg, #2b1b52 0%, #241a45 45%, #17102e 100%)',
        }}
      >
        {/* 星點 */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle 1.5px at 12% 18%, rgba(255,255,255,0.8) 1.5px, transparent 2.2px), radial-gradient(circle 1px at 82% 12%, rgba(255,255,255,0.7) 1px, transparent 1.8px), radial-gradient(circle 1.2px at 68% 32%, rgba(255,255,255,0.6) 1.2px, transparent 2px), radial-gradient(circle 1px at 28% 42%, rgba(255,255,255,0.55) 1px, transparent 1.8px), radial-gradient(circle 1.4px at 90% 55%, rgba(255,255,255,0.65) 1.4px, transparent 2.1px), radial-gradient(circle 1px at 8% 68%, rgba(255,255,255,0.5) 1px, transparent 1.8px)',
          }}
        />
        <div className="relative h-full flex flex-col items-center text-center px-6 py-6">
          <p className="text-[11px] font-bold tracking-[0.25em] text-pink-200/90">
            {SITE_LABEL}
          </p>
          <h3 className="mt-1.5 text-xl font-extrabold text-white leading-snug">{title}</h3>
          {subtitle && <p className="mt-1 text-xs text-violet-200/80">{subtitle}</p>}

          <img
            src={mascotSrc}
            alt=""
            className="mt-3 w-24 h-24 object-contain rounded-3xl"
          />

          {keyword && (
            <p className="mt-2 text-sm font-bold text-amber-200">
              今日關鍵字：{keyword}
            </p>
          )}

          {scores && scores.length > 0 && (
            <div className="mt-3 w-full space-y-1.5">
              {scores.map((score) => (
                <div key={score.label} className="flex items-center gap-2 text-[11px]">
                  <span className="w-10 shrink-0 text-right text-violet-100/90 font-semibold">
                    {score.label}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-pink-400 via-fuchsia-400 to-amber-300"
                      style={{ width: `${Math.max(0, Math.min(100, score.value))}%` }}
                    />
                  </div>
                  <span className="w-7 shrink-0 text-left font-extrabold text-white">
                    {score.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {highlights && highlights.length > 0 && (
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {highlights.map((item) => (
                <span
                  key={item}
                  className="px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] text-violet-50"
                >
                  {item}
                </span>
              ))}
            </div>
          )}

          {quote && (
            <p className="mt-3 text-xs leading-relaxed text-pink-100/95 px-1">
              「{quote}」
            </p>
          )}

          <p className="mt-auto pt-3 text-[11px] font-semibold text-violet-200/70">
            {SITE_LABEL}・{SITE_URL_LABEL}
          </p>
        </div>
      </div>

      {/* 操作按鈕 */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-400 hover:to-violet-400 disabled:opacity-60 text-white text-xs font-bold transition cursor-pointer shadow-md shadow-fuchsia-500/30"
        >
          <Download className="w-3.5 h-3.5" />
          {downloading ? '產生中…' : '下載圖片'}
        </button>
        <button
          type="button"
          onClick={() => copyText(`${shareText}\n${shareUrl}`, '已複製分享文字')}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
          複製文字
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          分享
        </button>
      </div>
      {status && (
        <p className="mt-2 text-center text-xs text-emerald-300 inline-flex items-center justify-center gap-1 w-full">
          <Check className="w-3.5 h-3.5" />
          {status}
        </p>
      )}
    </div>
  );
}
