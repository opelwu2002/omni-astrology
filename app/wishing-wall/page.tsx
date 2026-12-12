import type { Metadata } from 'next';
import WishingWallClient from './WishingWallClient';

export const metadata: Metadata = {
  title: '許願牆｜寫下心願掛上星空・實現了回來還願｜Omni-Astrology',
  description:
    '把感情、事業、財運、健康、學業心願寫下來掛上許願牆，實現後標記還願。目前為本機版，願望只存在你自己的裝置；牆上另有清楚標示的示範願望。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/wishing-wall' },
  openGraph: {
    title: '許願牆｜寫下心願，實現了回來還願｜Omni-Astrology',
    description:
      '感情、事業、財運、健康、學業心願一次掛上牆。本機版只存自己裝置，含示範願望。',
    url: 'https://omni-astrology.vercel.app/wishing-wall',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

export default function WishingWallPage() {
  return <WishingWallClient />;
}
