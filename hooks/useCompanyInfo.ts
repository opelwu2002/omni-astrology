'use client';

/**
 * 營運機構與公司聯絡資訊動態讀取 Hook (hooks/useCompanyInfo.ts)
 * 1. 初始帶入預設值避免畫面閃爍
 * 2. 掛載時即時從 /api/company-info 抓取最新資料（停用快取）
 * 3. 監聽自訂事件 company-info-updated，後台一儲存即同步刷新全頁組件
 */

import { useState, useEffect, useCallback } from 'react';
import {
  CompanyInfo,
  DEFAULT_COMPANY_INFO,
  COMPANY_INFO_UPDATED_EVENT,
} from '@/lib/company-info';

export function useCompanyInfo() {
  const [info, setInfo] = useState<CompanyInfo>(DEFAULT_COMPANY_INFO);
  const [isLoaded, setIsLoaded] = useState(false);

  const fetchInfo = useCallback(async () => {
    try {
      const res = await fetch(`/api/company-info?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json?.success && json?.data) {
        setInfo({
          ...DEFAULT_COMPANY_INFO,
          ...json.data,
        });
      }
    } catch {
      // 保留既有狀態或預設值
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchInfo();

    const handleUpdated = () => {
      fetchInfo();
    };

    window.addEventListener(COMPANY_INFO_UPDATED_EVENT, handleUpdated);
    return () => {
      window.removeEventListener(COMPANY_INFO_UPDATED_EVENT, handleUpdated);
    };
  }, [fetchInfo]);

  return { info, isLoaded, refresh: fetchInfo };
}
