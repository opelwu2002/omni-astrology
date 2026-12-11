import type { Metadata } from 'next';
import ServicePage from '@/components/ServicePage';

export const metadata: Metadata = {
  title: '西洋占星免費排盤｜Omni-Astrology 四合一命理平台',
  description:
    '免費排西洋占星圓盤：太陽、月亮、上升星座與十大行星落點、宮位相位即時運算，免註冊直接看；再到首頁看 14 維度全景報告與四合一深層解盤。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/astrology' },
  openGraph: {
    title: '西洋占星免費排盤｜Omni-Astrology',
    description:
      '免費排西洋占星圓盤：太陽、月亮、上升星座與十大行星落點即時運算，免註冊直接看。',
    url: 'https://omni-astrology.vercel.app/astrology',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function AstrologyPage() {
  return <ServicePage service="astrology" />;
}
