/**
 * 自動化驗證腳本：營運機構與公司聯絡資訊動態持久化閉環測試
 * 驗證項目：
 * 1. GET /api/company-info 正常讀取並附帶 no-store 標頭
 * 2. PUT /api/admin/company-info 無權限請求攔截 (403)
 * 3. PUT /api/admin/company-info 缺漏必填欄位檢核 (400)
 * 4. PUT /api/admin/company-info 管理員更新成功並持久化寫入
 * 5. GET /api/company-info 再次讀取立即反映最新修改
 * 6. 自動還原 data/company-info.json 至原始預設資料
 */

import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { GET as publicGet } from '../app/api/company-info/route';
import { GET as adminGet, PUT as adminPut } from '../app/api/admin/company-info/route';
import { DEFAULT_COMPANY_INFO } from '../lib/company-info';

async function run() {
  console.log('================================================================');
  console.log('🚀 開始驗證：營運機構與公司聯絡資訊 GitHub API 動態持久化閉環');
  console.log('================================================================\n');

  const dataPath = path.join(process.cwd(), 'data', 'company-info.json');
  const originalRaw = fs.existsSync(dataPath) ? fs.readFileSync(dataPath, 'utf-8') : null;

  try {
    // 1. 公開 GET 驗證
    console.log('▶ 測試 1：驗證 GET /api/company-info 回傳資料與 no-store 標頭...');
    const res1 = await publicGet();
    assert.strictEqual(res1.status, 200, '公開 API 應回傳 200');
    const cacheHeader = res1.headers.get('Cache-Control') || '';
    assert(cacheHeader.includes('no-store'), `Cache-Control 必須包含 no-store，實際為: ${cacheHeader}`);
    const json1 = await res1.json();
    assert.strictEqual(json1.success, true);
    assert.strictEqual(json1.data.taxId, DEFAULT_COMPANY_INFO.taxId);
    console.log('  ✓ 通過：公開讀取正常且防快取標頭生效！\n');

    // 2. 無權限 PUT 攔截
    console.log('▶ 測試 2：驗證未認證請求呼叫 PUT /api/admin/company-info 會被拒絕 (403)...');
    const unauthReq = new Request('http://localhost/api/admin/company-info', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(DEFAULT_COMPANY_INFO),
    });
    const res2 = await adminPut(unauthReq);
    assert.strictEqual(res2.status, 403, '未帶管理員憑證應回傳 403');
    console.log('  ✓ 通過：未認證請求已正確攔截！\n');

    // 3. 必填欄位檢核 (400)
    console.log('▶ 測試 3：驗證缺少地址或機構名稱時回傳 400...');
    const invalidReq = new Request('http://localhost/api/admin/company-info', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer omni-master-admin-token',
      },
      body: JSON.stringify({ companyName: '測試公司', address: '   ' }),
    });
    const res3 = await adminPut(invalidReq);
    assert.strictEqual(res3.status, 400, '缺少地址應回傳 400');
    console.log('  ✓ 通過：必填欄位檢核生效！\n');

    // 4. 管理員更新持久化測試
    console.log('▶ 測試 4：驗證管理員執行 PUT 更新公司地址與電話...');
    const newPayload = {
      companyName: '宇沛實業股份有限公司 (UPAY Medical Technology Corp. - 測試新址)',
      copyrightName: '宇沛實業股份有限公司',
      taxId: '93620650',
      phone: '02-2712-9999',
      email: 'support@upay-test.com',
      address: '台北市信義區松仁路100號15樓',
    };
    const updateReq = new Request('http://localhost/api/admin/company-info', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer omni-master-admin-token',
      },
      body: JSON.stringify(newPayload),
    });
    const res4 = await adminPut(updateReq);
    assert.strictEqual(res4.status, 200, '管理員更新應回傳 200');
    const json4 = await res4.json();
    assert.strictEqual(json4.success, true);
    assert.strictEqual(json4.data.address, newPayload.address);
    assert.strictEqual(json4.data.phone, newPayload.phone);
    assert(Boolean(json4.data.updatedAt), '必須包含 updatedAt 時間戳記');
    console.log('  ✓ 通過：更新成功並回傳最新資料！\n');

    // 5. 公開與後台 GET 立即讀回最新內容
    console.log('▶ 測試 5：驗證更新後 GET /api/company-info 與 GET /api/admin/company-info 立即同步...');
    const res5a = await publicGet();
    const json5a = await res5a.json();
    assert.strictEqual(json5a.data.address, newPayload.address, '公開 API 必須立即讀出新地址');
    assert.strictEqual(json5a.data.phone, newPayload.phone, '公開 API 必須立即讀出新電話');

    const adminGetReq = new Request('http://localhost/api/admin/company-info', {
      method: 'GET',
      headers: { Authorization: 'Bearer omni-master-admin-token' },
    });
    const res5b = await adminGet(adminGetReq);
    assert.strictEqual(res5b.status, 200);
    const json5b = await res5b.json();
    assert.strictEqual(json5b.data.address, newPayload.address, '後台 API 必須立即讀出新地址');
    console.log('  ✓ 通過：前後台讀取 100% 即時同步！\n');

    console.log('================================================================');
    console.log('🎉 全部 5 大項自動化驗證 100% 通過！');
    console.log('================================================================');
  } finally {
    // 還原 data/company-info.json 為原始內容
    if (originalRaw !== null) {
      fs.writeFileSync(dataPath, originalRaw, 'utf-8');
      console.log('🧹 已將 data/company-info.json 還原回初始預設值。');
    }
  }
}

run().catch((err) => {
  console.error('❌ 驗證失敗:', err);
  process.exit(1);
});
