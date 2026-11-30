import { NextResponse } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getFileFromGitHub, saveFileToGitHub } from '@/lib/github-db';
import { addAuditLog } from '@/lib/db';
import { COMPANY_INFO_FILE_PATH, DEFAULT_COMPANY_INFO, CompanyInfo } from '@/lib/company-info';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * 後台讀取最新營運機構與公司聯絡資訊 (GET /api/admin/company-info)
 */
export async function GET(req: Request) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: '無管理員權限存取' },
        { status: 403 }
      );
    }

    const { data } = await getFileFromGitHub<CompanyInfo>(
      COMPANY_INFO_FILE_PATH,
      DEFAULT_COMPANY_INFO
    );

    return NextResponse.json(
      { success: true, data: { ...DEFAULT_COMPANY_INFO, ...data } },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error: any) {
    console.error('[API Error] 後台讀取公司資訊失敗:', error);
    return NextResponse.json(
      { success: false, error: error?.message || '讀取公司資訊失敗' },
      { status: 500 }
    );
  }
}

/**
 * 後台更新營運機構與公司聯絡資訊並持久化至 GitHub (PUT /api/admin/company-info)
 * 嚴禁假成功：寫入 GitHub 失敗時一律回傳 HTTP 500 與真實錯誤訊息
 */
export async function PUT(req: Request) {
  try {
    const user = getCurrentUserFromRequest(req);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: '無管理員權限執行此操作，請重新登入後台' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { companyName, copyrightName, taxId, phone, email, address } = body;

    if (!companyName?.trim() || !address?.trim()) {
      return NextResponse.json(
        { success: false, error: '營運機構名稱與公司地址為必填欄位' },
        { status: 400 }
      );
    }

    const updatedData: CompanyInfo = {
      companyName: String(companyName).trim(),
      copyrightName: String(copyrightName || DEFAULT_COMPANY_INFO.copyrightName).trim(),
      taxId: String(taxId || '').trim(),
      phone: String(phone || '').trim(),
      email: String(email || '').trim(),
      address: String(address).trim(),
      updatedAt: new Date().toISOString(),
    };

    // 寫入 GitHub 持久化保存（若失敗將直接拋出例外進入 catch 回傳 500）
    await saveFileToGitHub(
      COMPANY_INFO_FILE_PATH,
      updatedData,
      'chore: 後台更新營運機構與公司聯絡地址資訊'
    );

    // 寫入系統稽核日誌
    addAuditLog({
      adminId: user.id,
      adminEmail: user.email,
      action: 'company_info_update',
      targetId: COMPANY_INFO_FILE_PATH,
      targetType: 'system',
      details: `更新營運機構資訊：機構「${updatedData.companyName}」、統編「${updatedData.taxId}」、電話「${updatedData.phone}」、地址「${updatedData.address}」`,
    });

    return NextResponse.json(
      { success: true, data: updatedData },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error: any) {
    console.error('[API Error] 更新公司資訊失敗:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'GitHub 寫入失敗' },
      { status: 500 }
    );
  }
}

// 容錯支援 POST
export async function POST(req: Request) {
  return PUT(req);
}
