import type { Metadata } from 'next';
import ServicePage from '@/components/ServicePage';

export const metadata: Metadata = {
  title: '八字四柱免費排盤｜Omni-Astrology 四合一命理平台',
  description:
    '免費排八字四柱命盤：真太陽時校準，日主元神、五行力量與出生節氣即時運算，免註冊直接看；再到首頁看 14 維度全景報告與四合一深層解盤。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/bazi' },
  openGraph: {
    title: '八字四柱免費排盤｜Omni-Astrology',
    description:
      '免費排八字四柱命盤：真太陽時校準，日主元神、五行力量與出生節氣即時運算，免註冊直接看。',
    url: 'https://omni-astrology.vercel.app/bazi',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function BaziPage() {
  return <ServicePage service="bazi" />;
}
