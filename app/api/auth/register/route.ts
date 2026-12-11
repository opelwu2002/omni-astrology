import { NextResponse } from 'next/server';
import { createUser, findUserByEmail } from '@/lib/usersStorage';
import { signToken, createPrivateJsonResponse } from '@/lib/auth';

// 註冊瘦身（第一階段 1-3）：註冊只收 Email＋密碼。
// 姓名、電話、公司、統編、行業、地址全部移到結帳／開立發票時才填；
// createUser 未傳姓名時以 Email 前綴為預設顯示名稱。

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // 1. 基礎必填驗證：只剩 Email＋密碼
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: '請填寫電子郵件與密碼' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: '請填寫正確格式的電子郵件 (Email)' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: '密碼長度至少需 6 個字元' },
        { status: 400 }
      );
    }

    // 2. 查重防護（直通全站單一資料存取核心）
    const existing = await findUserByEmail(cleanEmail);
    if (existing) {
      return NextResponse.json(
        { success: false, error: '此電子郵件已被註冊' },
        { status: 400 }
      );
    }

    // 3. 建立新會員（原子性持久化寫入，100% 直連 Single Source of Truth Service）
    const user = await createUser({
      email: cleanEmail,
      password,
    });

    if (!user || !user.id) {
      return NextResponse.json(
        { success: false, error: '資料庫寫入失敗，未能確認會員身分' },
        { status: 500 }
      );
    }

    // 4. 真正寫入資料庫成功後，才簽發 JWT Token 與 Cookie
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const res = createPrivateJsonResponse({
      success: true,
      user,
      token,
      message: '會員註冊成功並已安全登入！',
    });

    res.cookies.set('token', token, {
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
      maxAge: 86400 * 7,
    });
    res.cookies.set('auth_token', token, {
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
      maxAge: 86400 * 7,
    });

    return res;
  } catch (error: any) {
    console.error('[register] 註冊處理異常:', error);
    const errorMsg = error?.message || '註冊失敗';
    const isDbError =
      errorMsg.includes('資料庫') ||
      errorMsg.includes('GitHub') ||
      errorMsg.includes('連線') ||
      errorMsg.includes('逾時');

    return NextResponse.json(
      { success: false, error: errorMsg },
      { status: isDbError ? 500 : 400 }
    );
  }
}
