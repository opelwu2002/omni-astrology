/**
 * 營運機構與公司聯絡資訊共用定義 (lib/company-info.ts)
 * 供前後端 API、共用頁尾與法務彈窗統一參照
 */

export interface CompanyInfo {
  companyName: string;
  copyrightName: string;
  taxId: string;
  phone: string;
  email: string;
  address: string;
  updatedAt?: string;
}

export const COMPANY_INFO_FILE_PATH = 'data/company-info.json';
export const COMPANY_INFO_UPDATED_EVENT = 'company-info-updated';

export const DEFAULT_COMPANY_INFO: CompanyInfo = {
  companyName: '宇沛實業股份有限公司 (UPAY Medical Technology Corporation)',
  copyrightName: '宇沛實業股份有限公司',
  taxId: '93620650',
  phone: '0911-027-688',
  email: 'opelwu2002@gmail.com',
  address: '台北市松山區八德路三段164號3樓之7',
};
