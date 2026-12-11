'use client';

/**
 * 邀請連結承接器（輕量版邀請制 3-1）
 * 掛在根 layout，全站任何頁面收到 ?inv=CODE 都會承接：
 * 驗證邀請碼（格式＋檢查碼＋7 天效期）後存入 localStorage pendingInviter，
 * 被邀請人之後到 /invite 完成一次測算並主動確認，即可領取獎勵。
 * 本組件不渲染任何畫面、不接後端、不改網址。
 */
import { useEffect, useRef } from 'react';
import { captureInviter } from '@/lib/referral';

export default function InviteCapture() {
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    try {
      const params = new URLSearchParams(window.location.search);
      const inv = params.get('inv');
      if (inv) {
        captureInviter(inv);
      }
    } catch {
      // 讀取網址參數失敗時靜默略過，不影響正常瀏覽
    }
  }, []);

  return null;
}
