import { NextResponse } from 'next/server';
import { getFileFromGitHub } from '@/lib/github-db';
import { COMPANY_INFO_FILE_PATH, DEFAULT_COMPANY_INFO, CompanyInfo } from '@/lib/company-info';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * 公開讀取營運機構與公司聯絡資訊 (GET /api/company-info)
 * 優先從 GitHub 倉庫讀取 data/company-info.json，強制關閉快取確保即時生效
 */
export async function GET() {
  try {
    const { data } = await getFileFromGitHub<CompanyInfo>(
      COMPANY_INFO_FILE_PATH,
      DEFAULT_COMPANY_INFO
    );
    return NextResponse.json(
      { success: true, data: { ...DEFAULT_COMPANY_INFO, ...data } },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
          Pragma: 'no-cache',
        },
      }
    );
  } catch (error: any) {
    console.error('[API Error] 讀取公司資訊失敗，降級回傳預設值:', error?.message);
    return NextResponse.json(
      { success: true, data: DEFAULT_COMPANY_INFO },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        },
      }
    );
  }
}
