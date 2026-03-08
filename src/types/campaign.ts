export type SiteName = 'moppy' | 'hapitas' | 'tamaru';

export interface Campaign {
  id: string;
  site: SiteName;
  title: string;
  description: string;
  pointAmount: string;
  originalAmount?: string;
  category: string;
  startDate: string;
  endDate: string;
  url: string;
  isNew: boolean;
  isLimited: boolean;
}

export interface SiteConfig {
  id: SiteName;
  name: string;
  color: string;
  bgColor: string;
  icon: string;
}

export const SITE_CONFIGS: Record<SiteName, SiteConfig> = {
  moppy: {
    id: 'moppy',
    name: 'モッピー',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    icon: '🟢',
  },
  hapitas: {
    id: 'hapitas',
    name: 'ハピタス',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-100',
    icon: '🟡',
  },
  tamaru: {
    id: 'tamaru',
    name: '貯まるモール',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    icon: '🔵',
  },
};
