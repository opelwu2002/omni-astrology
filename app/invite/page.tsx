import type { Metadata } from 'next';
import InvitePageClient from './InvitePageClient';

export const metadata: Metadata = {
  title: '邀請朋友一起算，雙方各得一次免費進階解讀｜Omni-Astrology',
  description:
    '把你的專屬邀請連結分享給朋友，朋友完成一次測算後，雙方各得 1 次免費進階解讀額度（深層解盤維度二免費解鎖一次）。每人邀請獎勵上限 3 次，邀請碼 7 天內有效。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: {
    canonical: 'https://omni-astrology.vercel.app/invite',
  },
  openGraph: {
    title: '邀請朋友一起算，雙方各得一次免費進階解讀｜Omni-Astrology',
    description:
      '朋友完成一次測算後，雙方各得 1 次免費進階解讀額度。每人上限 3 次，邀請碼 7 天內有效。',
    url: 'https://omni-astrology.vercel.app/invite',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function InvitePage() {
  return <InvitePageClient />;
}
