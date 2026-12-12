import { NextResponse} from 'next/server';
import { getCurrentUserFromRequest} from '@/lib/auth';
import { getDbContent} from '@/lib/db';
import { getFileFromGitHub, saveFileToGitHub} from '@/lib/github-db';

const ALLOWED_FILES = [
'numerology_db.json',
'astrology_planets_db.json',
'bazi_db.json',
'ziwei_stars_db.json',
];

function isAllowedFile(file: unknown): file is string {
return typeof file === 'string' && ALLOWED_FILES.includes(file);
}

export async function GET(request: Request) {
try {
const user = getCurrentUserFromRequest(request);
if (!user || user.role!== 'admin') {
return NextResponse.json({ success: false, error: '無管理員權限'}, { status: 403});
}

const { searchParams} = new URL(request.url);
const file = searchParams.get('file');

if (!isAllowedFile(file)) {
return NextResponse.json(
{ success: false, error: '無效的資料庫檔案名稱'},
{ status: 400}
);
}

// 優先讀 GitHub 上的最新版本（後台剛儲存的內容），讀不到才降級本機檔案，
// 確保「儲存 → 重新載入」看到的是同一份內容。
const { data} = await getFileFromGitHub<unknown>(`data/${file}`, null);
const content =
data!== null && data!== undefined
? JSON.stringify(data, null, 2)
: getDbContent(file);
return NextResponse.json({ success: true, file, content});
} catch (error: any) {
return NextResponse.json(
{ success: false, error: error?.message || '讀取資料庫失敗'},
{ status: 500}
);
}
}

export async function POST(request: Request) {
try {
const user = getCurrentUserFromRequest(request);
if (!user || user.role!== 'admin') {
return NextResponse.json({ success: false, error: '無管理員權限'}, { status: 403});
}

const body = await request.json().catch(() => ({}));
// 後台 UI 以?file= 傳檔名、body 只帶 content；同時相容 body 帶 file 的舊呼叫。
// （舊版只讀 body.file，導致後台儲存永遠回 400。）
const { searchParams} = new URL(request.url);
const file = body?.file?? searchParams.get('file');
const content = body?.content;

if (!isAllowedFile(file)) {
return NextResponse.json(
{ success: false, error: '無效的資料庫檔案名稱'},
{ status: 400}
);
}

if (typeof content!== 'string' ||!content.trim()) {
return NextResponse.json(
{ success: false, error: '內容不可為空，請貼上完整的 JSON 文本。'},
{ status: 400}
);
}

let parsed: unknown;
try {
parsed = JSON.parse(content);
} catch {
return NextResponse.json(
{ success: false, error: 'JSON 格式語法錯誤，請檢查標點符號（逗號、引號、大括號）後再儲存。'},
{ status: 400}
);
}

// 透過既有 GitHub Contents API 持久化（與訂單/公司資訊同一機制，零新增服務）。
// Vercel 唯讀檔案系統下若未設定 GITHUB_TOKEN，saveFileToGitHub 會拋錯，
// 這裡如實回報失敗，不再假裝儲存成功。
// 注意：解讀引擎在建置時打包這些 JSON，儲存後需等重新部署完成才會在前台生效。
await saveFileToGitHub(`data/${file}`, parsed, `chore(admin): 更新文字庫 ${file}`);

return NextResponse.json({
success: true,
message: `資料庫檔案已儲存至 GitHub 倉庫，待網站重新部署完成後前台即會生效。`,
});
} catch (error: any) {
return NextResponse.json(
{
success: false,
error:
error?.message ||
'儲存失敗：無法寫入 GitHub 倉庫，請確認伺服器已設定 GITHUB_TOKEN。',
},
{ status: 500}
);
}
}
