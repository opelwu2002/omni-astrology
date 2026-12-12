import { getCurrentUserFromRequest, createPrivateJsonResponse } from '@/lib/auth';
import { getUserProfiles, findUserById, findUserByEmail, toSafeUser } from '@/lib/db';
import { findAuthUserByEmail, toSafeAuthUser } from '@/lib/auth-users';

export async function GET(request: Request) {
  try {
    const user = getCurrentUserFromRequest(request);
    if (!user) {
      return createPrivateJsonResponse({ success: false, user: null }, { status: 401 });
    }

    // 與註冊/登入/後台共用同一個會員儲存核心（usersStorage → GitHub），
    // 避免後台改了權限、這裡卻讀到 lib/db 本機舊資料的雙來源分裂；
    // 查無時才降級 lib/db 本機資料。
    const authUser = await findAuthUserByEmail(user.email);
    const dbUser = authUser ? null : findUserById(user.id) || findUserByEmail(user.email);
    const freshUser = authUser
      ? toSafeAuthUser(authUser)
      : dbUser
        ? toSafeUser(dbUser)
        : user;

    // 若身分為管理員，強制保證全套權限開通
    if (freshUser.role === 'admin') {
      freshUser.unlockedTiers = ['free', 'level2', 'level3', 'synastry_addon'];
    }

    const cloudProfiles = getUserProfiles(user.id);

    return createPrivateJsonResponse({
      success: true,
      user: freshUser,
      cloudProfiles,
    });
  } catch (error: any) {
    return createPrivateJsonResponse(
      { success: false, error: error?.message || '讀取失敗' },
      { status: 500 }
    );
  }
}
