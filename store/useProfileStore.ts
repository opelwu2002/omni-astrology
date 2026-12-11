/**
 * 個人檔案狀態管理 (Zustand + LocalStorage 持久化)
 *
 * 注意：本站不再預設自動載入範例檔案。新訪客進站時 profiles 為空，
 * 需自行建立命盤；範例檔案只在使用者點「先看範例」時才由
 * loadExampleProfile() 載入。舊版 localStorage 若還留有預設範例檔，
 * 會由 persist migrate（version 2）移除。
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { UserProfile, TimeCalculationResult } from '@/types/profile';
import { DEFAULT_LOCATION } from '@/lib/geoData';
import { calculateSolarAndUtcTime, logTimeCalculationSummary } from '@/lib/timeUtils';

// 使用者目前最想問的問題（首頁三步引導第一步，帶入後續開場文案）
export type QuestionIntent = 'love' | 'career' | 'wealth' | 'health' | 'year';

export const QUESTION_INTENT_LABELS: Record<QuestionIntent, string> = {
  love: '感情',
  career: '事業',
  wealth: '財運',
  health: '健康',
  year: '今年運勢',
};

interface ProfileState {
  profiles: UserProfile[];
  activeProfileId: string | null;
  activeCalculationResult: TimeCalculationResult | null;
  intent: QuestionIntent | null;

  // 動作
  addProfile: (data: Omit<UserProfile, 'id' | 'createdAt'>) => UserProfile;
  updateProfile: (id: string, data: Partial<Omit<UserProfile, 'id' | 'createdAt'>>) => void;
  deleteProfile: (id: string) => void;
  setActiveProfile: (id: string) => void;
  recalculateActive: () => void;
  setIntent: (intent: QuestionIntent | null) => void;
  loadExampleProfile: () => UserProfile;
}

// 範例檔案：只在使用者點「先看範例」時才載入，不再預設自動載入
const exampleProfile: UserProfile = {
  id: 'default-profile-1',
  name: '範例使用者',
  gender: 'male',
  birthDate: '1995-10-24',
  birthTime: '12:30',
  location: DEFAULT_LOCATION,
  createdAt: 1700000000000,
  notes: '範例檔案（台北）',
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      profiles: [],
      activeProfileId: null,
      activeCalculationResult: null,
      intent: null,

      addProfile: (data) => {
        const newId = `profile-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
        const newProfile: UserProfile = {
          ...data,
          id: newId,
          createdAt: Date.now(),
        };

        const calc = calculateSolarAndUtcTime(
          newProfile.birthDate,
          newProfile.birthTime,
          newProfile.location
        );

        // 控制台輸出日誌
        logTimeCalculationSummary(calc);

        set((state) => ({
          profiles: [newProfile, ...state.profiles],
          activeProfileId: newId,
          activeCalculationResult: calc,
        }));

        return newProfile;
      },

      updateProfile: (id, updatedData) => {
        set((state) => {
          const updatedProfiles = state.profiles.map((p) =>
            p.id === id ? { ...p, ...updatedData } : p
          );

          let updatedCalc = state.activeCalculationResult;
          if (state.activeProfileId === id) {
            const target = updatedProfiles.find((p) => p.id === id);
            if (target) {
              updatedCalc = calculateSolarAndUtcTime(
                target.birthDate,
                target.birthTime,
                target.location
              );
              logTimeCalculationSummary(updatedCalc);
            }
          }

          return {
            profiles: updatedProfiles,
            activeCalculationResult: updatedCalc,
          };
        });
      },

      deleteProfile: (id) => {
        set((state) => {
          const remaining = state.profiles.filter((p) => p.id !== id);
          let nextActiveId = state.activeProfileId;
          let nextCalc = state.activeCalculationResult;

          if (state.activeProfileId === id) {
            nextActiveId = remaining.length > 0 ? remaining[0].id : null;
            if (nextActiveId) {
              const target = remaining[0];
              nextCalc = calculateSolarAndUtcTime(
                target.birthDate,
                target.birthTime,
                target.location
              );
              logTimeCalculationSummary(nextCalc);
            } else {
              nextCalc = null;
            }
          }

          return {
            profiles: remaining,
            activeProfileId: nextActiveId,
            activeCalculationResult: nextCalc,
          };
        });
      },

      setActiveProfile: (id) => {
        const state = get();
        const target = state.profiles.find((p) => p.id === id);
        if (!target) return;

        const calc = calculateSolarAndUtcTime(
          target.birthDate,
          target.birthTime,
          target.location
        );

        logTimeCalculationSummary(calc);

        set({
          activeProfileId: id,
          activeCalculationResult: calc,
        });
      },

      recalculateActive: () => {
        const state = get();
        const target = state.profiles.find((p) => p.id === state.activeProfileId);
        if (!target) return;

        const calc = calculateSolarAndUtcTime(
          target.birthDate,
          target.birthTime,
          target.location
        );

        logTimeCalculationSummary(calc);

        set({ activeCalculationResult: calc });
      },

      setIntent: (intent) => {
        set({ intent });
      },

      loadExampleProfile: () => {
        const existing = get().profiles.find((p) => p.id === exampleProfile.id);
        if (existing) {
          get().setActiveProfile(existing.id);
          return existing;
        }

        const calc = calculateSolarAndUtcTime(
          exampleProfile.birthDate,
          exampleProfile.birthTime,
          exampleProfile.location
        );
        logTimeCalculationSummary(calc);

        set((state) => ({
          profiles: [exampleProfile, ...state.profiles],
          activeProfileId: exampleProfile.id,
          activeCalculationResult: calc,
        }));

        return exampleProfile;
      },
    }),
    {
      name: 'omni-astrology-profiles-v1',
      storage: createJSONStorage(() => localStorage),
      version: 2,
      // 舊版預設種的範例檔案（default-profile-1）不再自動顯示：
      // 從舊版 localStorage 還原時把它移除，避免回訪者第一眼仍看到別人的命盤。
      migrate: (persistedState, _version) => {
        const state = (persistedState || {}) as Partial<ProfileState>;
        const profiles = (state.profiles || []).filter((p) => p.id !== exampleProfile.id);
        const activeProfileId = profiles.some((p) => p.id === state.activeProfileId)
          ? state.activeProfileId ?? null
          : profiles[0]?.id ?? null;
        return {
          ...(state as ProfileState),
          profiles,
          activeProfileId,
          // 時間推算結果由各頁面依當前檔案即時重算，這裡清空避免沿用舊檔的數值
          activeCalculationResult: null,
        };
      },
    }
  )
);
