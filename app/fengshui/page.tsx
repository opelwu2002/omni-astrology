import type { Metadata } from 'next';
import FengshuiClient from './FengshuiClient';

export const metadata: Metadata = {
  title: '風水方位免費查｜八宅命卦吉方羅盤・床位財位怎麼擺｜Omni-Astrology',
  description:
    '輸入出生年與性別，免費算八宅命卦（東四命／西四命）與八方吉凶：生氣、天醫、延年、伏位吉方與宜避開方位，互動羅盤點方位看床位、書桌、大門、財位佈置建議。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/fengshui' },
  openGraph: {
    title: '風水方位免費查｜八宅命卦吉方羅盤｜Omni-Astrology',
    description:
      '出生年＋性別算命卦，互動羅盤看八方吉凶與床位、書桌、大門、財位佈置建議。',
    url: 'https://omni-astrology.vercel.app/fengshui',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function FengshuiPage() {
  return <FengshuiClient />;
}
