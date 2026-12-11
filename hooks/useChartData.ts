'use client';

/**
 * 共用命盤運算 Hook（useChartData）
 * 從首頁 app/page.tsx 原封搬移的五路測算 useMemo，不改任何演算邏輯：
 * 時間引擎（真太陽時 / UTC）→ 西洋占星（astronomy-engine）→ 八字（lunar-javascript）
 * → 紫微斗數 → 生命靈數 → 14 維度綜合報告。
 * 首頁與各獨立服務頁共用此 Hook，保證兩邊算出同一張命盤。
 */
import { useMemo } from 'react';
import { useProfileStore } from '@/store/useProfileStore';
import { calculateSolarAndUtcTime } from '@/lib/timeUtils';
import { calculateWesternAstrology } from '@/lib/astrology/westernAstrology';
import { calculateBaziChart } from '@/lib/astrology/baziEngine';
import { calculateZiweiChart } from '@/lib/astrology/ziweiEngine';
import { calculateNumerology } from '@/lib/astrology/numerologyEngine';
import { calculateFourteenDimensionsReport } from '@/lib/interpretationEngine';

export function useChartData() {
  const profiles = useProfileStore((state) => state.profiles);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const setActiveProfile = useProfileStore((state) => state.setActiveProfile);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0] || null,
    [profiles, activeProfileId],
  );

  // 1. 時間引擎推算 (UTC, 真太陽時, DST)
  const timeResult = useMemo(() => {
    if (!activeProfile) return null;
    return calculateSolarAndUtcTime(
      activeProfile.birthDate,
      activeProfile.birthTime,
      activeProfile.location,
    );
  }, [activeProfile]);

  // 2. 西洋占星排盤推算 (十大行星, 宮位, 相位)
  const westernChartData = useMemo(() => {
    if (!timeResult || !activeProfile) return null;
    return calculateWesternAstrology(
      new Date(timeResult.utcTimestamp),
      activeProfile.location.latitude,
      activeProfile.location.longitude,
    );
  }, [timeResult, activeProfile]);

  // 3. 八字命理排盤推算 (四柱干支, 十神, 五行)
  const baziChartData = useMemo(() => {
    if (!timeResult) return null;
    return calculateBaziChart(timeResult.trueSolarDate, timeResult.trueSolarTimeOnly);
  }, [timeResult]);

  // 4. 紫微斗數排盤推算 (十二宮位, 十四主星, 四化)
  const ziweiChartData = useMemo(() => {
    if (!timeResult || !activeProfile) return null;
    return calculateZiweiChart(
      timeResult.trueSolarDate,
      timeResult.trueSolarTimeOnly,
      activeProfile.gender,
    );
  }, [timeResult, activeProfile]);

  // 5. 生命靈數推算 (命運數, 九宮格, 連線)
  const numerologyChartData = useMemo(() => {
    if (!activeProfile) return null;
    return calculateNumerology(activeProfile.birthDate);
  }, [activeProfile]);

  // 命宮主星
  const mingMajorStar = useMemo(() => {
    if (!ziweiChartData) return '紫微';
    const mingPalace = ziweiChartData.palaces.find((p) => p.name === '命宮');
    return mingPalace?.majorStars[0]?.name || '紫微';
  }, [ziweiChartData]);

  // 14 維度命理解析報告真實推導計算
  const fourteenDimensionsReport = useMemo(() => {
    if (!westernChartData || !baziChartData || !ziweiChartData || !numerologyChartData || !activeProfile) {
      return null;
    }
    return calculateFourteenDimensionsReport({
      western: westernChartData,
      bazi: baziChartData,
      ziwei: ziweiChartData,
      numerology: numerologyChartData,
      profile: {
        name: activeProfile.name,
        gender: activeProfile.gender,
        birthDate: activeProfile.birthDate,
        birthTime: activeProfile.birthTime,
        locationName: activeProfile.location.name,
      },
    });
  }, [westernChartData, baziChartData, ziweiChartData, numerologyChartData, activeProfile]);

  return {
    profiles,
    activeProfile,
    setActiveProfile,
    timeResult,
    westernChartData,
    baziChartData,
    ziweiChartData,
    numerologyChartData,
    fourteenDimensionsReport,
    mingMajorStar,
  };
}
