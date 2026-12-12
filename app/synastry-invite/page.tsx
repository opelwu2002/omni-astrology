import type { Metadata } from 'next';
import SynastryInviteClient from './SynastryInviteClient';

export const metadata: Metadata = {
  title: '雙人合盤邀請｜產生連結邀對方一起看緣分指數｜Omni-Astrology',
  description:
    '輸入生日產生合盤邀請連結，傳給戀人、家人或合夥人；對方輸入生日即可免費看到西洋占星、八字、紫微、生命靈數四合一緣分契合指數與相處錦囊。免註冊，連結不含姓名電話等個資。',
  metadataBase: new URL('https://omni-astrology.vercel.app'),
  alternates: { canonical: 'https://omni-astrology.vercel.app/synastry-invite' },
  openGraph: {
    title: '雙人合盤邀請｜來看看我們的緣分指數｜Omni-Astrology',
    description:
      '有人邀請你一起合盤：輸入生日，免費看四合一緣分契合指數與雙人相處錦囊。',
    url: 'https://omni-astrology.vercel.app/synastry-invite',
    siteName: 'Omni-Astrology',
    locale: 'zh_TW',
    type: 'website',
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SynastryInvitePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  return (
    <SynastryInviteClient
      initialParams={{
        d: firstValue(params.d),
        t: firstValue(params.t),
        g: firstValue(params.g),
      }}
    />
  );
}
