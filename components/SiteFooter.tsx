'use client';

/**
 * 全站共用官方版權與營運機構法定頁尾組件 (components/SiteFooter.tsx)
 * 1. 透過 /api/company-info 動態讀取最新 GitHub 雲端公司資訊（零硬編碼）
 * 2. 監聽自訂事件 company-info-updated，後台儲存後即時同步刷新頁尾顯示
 * 3. 修正版權宣告文字重複問題（© 2026 {info.copyrightName} 版權所有 All Rights Reserved.）
 */

import React, { useState } from 'react';
import { ShieldCheck, Phone, Mail, MapPin, Building2, Sun, Moon, Scale } from 'lucide-react';
import LegalDisclaimerModal from '@/components/LegalDisclaimerModal';
import { useCompanyInfo } from '@/hooks/useCompanyInfo';

export default function SiteFooter() {
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
  const { info } = useCompanyInfo();

  // 供 tel: 連結使用的純數字與 + 號格式
  const cleanPhoneHref = (info.phone || '').replace(/[^\d+]/g, '');

  return (
    <footer className="border-t border-white/10 bg-[#150b28]/95 text-violet-200/70 text-xs mt-auto">
      {/* 完整法務條款 Modal */}
      <LegalDisclaimerModal
        isOpen={isLegalModalOpen}
        onClose={() => setIsLegalModalOpen(false)}
      />

      {/* 頂部快速標語 */}
      <div className="border-b border-white/10 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-[11px]">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-violet-100">
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              八字與紫微真太陽時校準
            </span>
            <span className="flex items-center gap-1.5 text-violet-100">
              <Moon className="w-3.5 h-3.5 text-indigo-400" />
              西洋占星 UTC 精確天文曆
            </span>
          </div>

          <div className="flex items-center gap-2 text-emerald-400 font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>企業級高精度中西命理演算引擎・隱私嚴密加密守護</span>
          </div>
        </div>
      </div>

      {/* 核心公司資訊與版權宣告 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* 左側：品牌名稱與願景 */}
          <div className="md:col-span-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-pink-400 to-violet-500 flex items-center justify-center text-white font-bold text-xs shadow-md">
                Ω
              </div>
              <h4 className="font-extrabold text-white text-sm tracking-wide">
                Omni-Astrology 四合一全方位命理平台
              </h4>
            </div>
            <p className="text-[11px] text-violet-200/70 leading-relaxed pr-4">
              融合東方八字五行、紫微斗數星曜、西洋本命星盤與畢達哥拉斯生命靈數。以科學天文曆法為基準，助您透析靈魂天賦、規避人生暗礁、把握黃金機遇。
            </p>
          </div>

          {/* 右側：公司法定登記資訊（動態渲染） */}
          <div className="md:col-span-7 bg-white/[0.04] p-4 rounded-3xl border border-white/10 text-[11px] space-y-2">
            <div className="flex items-center gap-2 text-violet-100 font-semibold text-xs border-b border-white/10 pb-1.5">
              <Building2 className="w-4 h-4 text-pink-300 shrink-0" />
              <span>營運機構：{info.companyName}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-4 pt-1">
              <div className="flex items-center gap-1.5">
                <span className="text-violet-200/50">統一編號：</span>
                <span className="text-slate-300 font-mono font-semibold">{info.taxId}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                <span className="text-violet-200/50">連絡電話：</span>
                <a
                  href={`tel:${cleanPhoneHref}`}
                  className="text-violet-100 hover:text-pink-300 font-mono"
                >
                  {info.phone}
                </a>
              </div>

              <div className="flex items-center gap-1.5 sm:col-span-2">
                <Mail className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                <span className="text-violet-200/50">電子信箱：</span>
                <a
                  href={`mailto:${info.email}`}
                  className="text-violet-100 hover:text-pink-300 font-mono"
                >
                  {info.email}
                </a>
              </div>

              <div className="flex items-start gap-1.5 sm:col-span-2">
                <MapPin className="w-3.5 h-3.5 text-pink-300 shrink-0 mt-0.5" />
                <span className="text-violet-200/50 shrink-0">公司地址：</span>
                <span className="text-slate-300">{info.address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 永久免責聲明摘要條款 (法律第三層防禦) */}
        <div className="mt-6 p-4 rounded-3xl bg-white/[0.03] border border-white/10 text-[11px] text-violet-200/70 leading-relaxed space-y-1">
          <div className="flex items-center gap-1.5 text-slate-300 font-bold">
            <Scale className="w-3.5 h-3.5 text-amber-400" />
            <span>【命理解析服務免責聲明與使用責任須知】</span>
          </div>
          <p className="text-violet-200/70 text-[11px] leading-relaxed">
            本平台所提供之紫微、八字、占星與靈數分析，係基於傳統民俗統計與心理學模型之演算輸出，純供個人自我探索與休閒娛樂參考。文本與建議絕非精神醫學、法律訴訟或金融投資決策之必然依據。使用者保有完全之獨立意志與最終判斷責任。詳細規範請參閱完整條款。
          </p>
        </div>

        {/* 底部法律宣告與連結 */}
        <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-violet-200/50">
          <p>© 2026 {info.copyrightName} 版權所有 All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsLegalModalOpen(true)}
              className="hover:text-pink-300 transition cursor-pointer"
            >
              服務條款
            </button>
            <button
              type="button"
              onClick={() => setIsLegalModalOpen(true)}
              className="hover:text-pink-300 transition cursor-pointer"
            >
              隱私權政策
            </button>
            <button
              type="button"
              onClick={() => setIsLegalModalOpen(true)}
              className="text-amber-400/90 hover:text-amber-300 font-semibold transition cursor-pointer flex items-center gap-1"
            >
              <Scale className="w-3 h-3" />
              <span>免責聲明條款</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
