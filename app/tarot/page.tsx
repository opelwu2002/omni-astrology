import type { Metadata } from 'next';
import ServicePage from '@/components/ServicePage';

export const metadata: Metadata = {
  title: '塔羅牌免費占卜｜Omni-Astrology 四合一命理平台',
  description:
    '免註冊免費塔羅占卜：大阿爾克那 22 張牌，單張今日啟示或三張時間之流牌陣，正逆位三層解讀；抽完再到首頁看完整解盤。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/tarot' },
  openGraph: {
    title: '塔羅牌免費占卜｜Omni-Astrology',
    description:
      '免註冊免費塔羅占卜：大阿爾克那 22 張牌，單張今日啟示或三張時間之流牌陣，正逆位三層解讀。',
    url: 'https://omni-astrology.vercel.app/tarot',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function TarotPage() {
  return <ServicePage service="tarot" />;
}
