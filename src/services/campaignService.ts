import { Campaign, SiteName } from '../types/campaign';
import { scrapeAll } from './scrapers';

const STORAGE_KEY = 'poikatsu_seen_campaigns';
const CACHE_KEY = 'poikatsu_campaign_cache';
const CACHE_TTL = 10 * 60 * 1000; // 10 min

function getSeenIds(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function markAsSeen(ids: string[]) {
  const seen = getSeenIds();
  ids.forEach((id) => seen.add(id));
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...seen]));
}

// ─── キャッシュ ──────────────────────────────────
interface CacheEntry {
  campaigns: Campaign[];
  timestamp: number;
}

function getCachedCampaigns(): Campaign[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const entry: CacheEntry = JSON.parse(raw);
    if (Date.now() - entry.timestamp > CACHE_TTL) return null;
    return entry.campaigns;
  } catch {
    return null;
  }
}

function setCachedCampaigns(campaigns: Campaign[]) {
  const entry: CacheEntry = { campaigns, timestamp: Date.now() };
  localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
}

// ─── モックデータ（フォールバック）─────────────────
function randomDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split('T')[0];
}

function getMockCampaigns(): Campaign[] {
  const seen = getSeenIds();
  const mocks: Omit<Campaign, 'id' | 'isNew'>[] = [
    { site: 'moppy', title: '楽天カード新規発行', description: '期間限定！楽天カード新規発行で通常の2倍ポイント還元中。年会費永年無料。', pointAmount: '16,000P', originalAmount: '8,000P', category: 'クレジットカード', startDate: randomDate(-1), endDate: randomDate(7), url: 'https://pc.moppy.jp', isLimited: true },
    { site: 'moppy', title: 'U-NEXT 31日間無料トライアル', description: '動画配信サービスU-NEXTの無料トライアル申込みでポイント獲得。', pointAmount: '1,800P', category: 'サブスクリプション', startDate: randomDate(-3), endDate: randomDate(14), url: 'https://pc.moppy.jp', isLimited: true },
    { site: 'moppy', title: 'SBI証券 口座開設', description: 'SBI証券の口座開設＋入金で高額ポイント。NISA口座も対象。', pointAmount: '12,000P', originalAmount: '6,000P', category: '金融・投資', startDate: randomDate(0), endDate: randomDate(10), url: 'https://pc.moppy.jp', isLimited: true },
    { site: 'moppy', title: 'Yahoo!ショッピング経由購入', description: 'モッピー経由でYahoo!ショッピングの購入金額の2%ポイント還元。', pointAmount: '2%還元', category: 'ネットショッピング', startDate: randomDate(-5), endDate: randomDate(30), url: 'https://pc.moppy.jp', isLimited: false },
    { site: 'hapitas', title: 'dカード GOLD 新規発行', description: '期間限定の特別還元！dカード GOLD新規発行で大量ポイント獲得チャンス。', pointAmount: '20,000pt', originalAmount: '10,000pt', category: 'クレジットカード', startDate: randomDate(0), endDate: randomDate(5), url: 'https://hapitas.jp', isLimited: true },
    { site: 'hapitas', title: 'じゃらん ホテル予約', description: 'じゃらんnet経由のホテル予約で宿泊料金の3.5%をポイント還元。', pointAmount: '3.5%還元', originalAmount: '1.5%還元', category: '旅行・ホテル', startDate: randomDate(-2), endDate: randomDate(12), url: 'https://hapitas.jp', isLimited: true },
    { site: 'hapitas', title: 'auカブコム証券 口座開設', description: '口座開設＋投資信託買付で高額ポイント獲得。初心者にもおすすめ。', pointAmount: '10,500pt', category: '金融・投資', startDate: randomDate(-1), endDate: randomDate(20), url: 'https://hapitas.jp', isLimited: true },
    { site: 'hapitas', title: 'ドミノ・ピザ オンライン注文', description: 'ハピタス経由のドミノ・ピザ注文で購入金額の4%ポイント還元。', pointAmount: '4%還元', category: '食品・グルメ', startDate: randomDate(-7), endDate: randomDate(21), url: 'https://hapitas.jp', isLimited: false },
    { site: 'tamaru', title: '楽天市場 お買い物', description: '貯まるモール経由で楽天市場の購入金額に対してボーナスポイント。', pointAmount: '最大+1%', originalAmount: '+0.5%', category: 'ネットショッピング', startDate: randomDate(0), endDate: randomDate(3), url: 'https://tamaru-mall.com', isLimited: true },
    { site: 'tamaru', title: 'ビックカメラ.com', description: '家電・PC購入で高還元。期間限定でポイント還元率が大幅アップ中。', pointAmount: '4%還元', originalAmount: '2%還元', category: 'ネットショッピング', startDate: randomDate(-1), endDate: randomDate(8), url: 'https://tamaru-mall.com', isLimited: true },
    { site: 'tamaru', title: 'ふるさと納税 さとふる', description: 'さとふる経由のふるさと納税でポイント獲得。実質還元率がさらにアップ。', pointAmount: '2.5%還元', category: '金融・投資', startDate: randomDate(-4), endDate: randomDate(15), url: 'https://tamaru-mall.com', isLimited: true },
  ];

  return mocks.map((c, i) => {
    const id = `${c.site}-${c.title.slice(0, 20)}-${i}`;
    return { ...c, id, isNew: !seen.has(id) };
  });
}

// ─── メイン取得関数（非同期） ────────────────────
export async function fetchCampaigns(filter?: {
  site?: SiteName;
  category?: string;
  limitedOnly?: boolean;
}): Promise<Campaign[]> {
  const seen = getSeenIds();

  // キャッシュ確認
  let campaigns = getCachedCampaigns();

  if (!campaigns) {
    // 実サイトからスクレイピング
    try {
      const results = await scrapeAll();
      const scraped: Campaign[] = [];
      let hasAny = false;

      for (const r of results) {
        if (r.campaigns.length > 0) {
          hasAny = true;
          scraped.push(...r.campaigns);
        }
        if (r.error) {
          console.warn(`[${r.site}] スクレイピング失敗: ${r.error}`);
        }
      }

      if (hasAny) {
        // isNew を正しく設定
        campaigns = scraped.map((c) => ({
          ...c,
          isNew: !seen.has(c.id),
        }));
        setCachedCampaigns(campaigns);
        console.log(`[poikatsu] ${campaigns.length}件のキャンペーンを取得しました`);
      } else {
        console.warn('[poikatsu] スクレイピング結果が空のためモックデータを使用します');
        campaigns = getMockCampaigns();
      }
    } catch (err) {
      console.warn('[poikatsu] スクレイピング失敗、モックデータを使用:', err);
      campaigns = getMockCampaigns();
    }
  }

  // フィルタ適用
  if (filter?.site) {
    campaigns = campaigns.filter((c) => c.site === filter.site);
  }
  if (filter?.category) {
    campaigns = campaigns.filter((c) => c.category === filter.category);
  }
  if (filter?.limitedOnly) {
    campaigns = campaigns.filter((c) => c.isLimited);
  }

  return campaigns.sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );
}

// ─── 同期版（キャッシュ or モック） ──────────────
export function fetchCampaignsSync(filter?: {
  site?: SiteName;
  category?: string;
  limitedOnly?: boolean;
}): Campaign[] {
  let campaigns = getCachedCampaigns() ?? getMockCampaigns();

  if (filter?.site) {
    campaigns = campaigns.filter((c) => c.site === filter.site);
  }
  if (filter?.category) {
    campaigns = campaigns.filter((c) => c.category === filter.category);
  }
  if (filter?.limitedOnly) {
    campaigns = campaigns.filter((c) => c.isLimited);
  }

  return campaigns.sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  );
}

export function getNewCampaigns(): Campaign[] {
  const campaigns = getCachedCampaigns() ?? getMockCampaigns();
  return campaigns.filter((c) => c.isNew);
}

export function markCampaignsAsSeen(campaigns: Campaign[]) {
  markAsSeen(campaigns.map((c) => c.id));
}

export function clearCache() {
  localStorage.removeItem(CACHE_KEY);
}

export function getCategories(): string[] {
  return [
    'クレジットカード',
    'ネットショッピング',
    '旅行・ホテル',
    '金融・投資',
    'アプリ・ゲーム',
    '美容・健康',
    '食品・グルメ',
    '通信・光回線',
    'サブスクリプション',
    '不動産',
  ];
}

export function simulateNewCampaign(): Campaign {
  const sites: SiteName[] = ['moppy', 'hapitas', 'tamaru'];
  const site = sites[Math.floor(Math.random() * sites.length)];
  const categories = getCategories();
  const category = categories[Math.floor(Math.random() * categories.length)];
  const points = Math.floor(Math.random() * 20000) + 500;
  const id = `${site}-new-${Date.now()}`;

  return {
    id,
    site,
    title: `【速報】${category}の新着案件`,
    description: `本日公開！${category}カテゴリの期間限定特別還元キャンペーン。お見逃しなく！`,
    pointAmount: `${points.toLocaleString()}P`,
    category,
    startDate: new Date().toISOString().split('T')[0],
    endDate: randomDate(Math.floor(Math.random() * 14) + 3),
    url: site === 'moppy' ? 'https://pc.moppy.jp' : site === 'hapitas' ? 'https://hapitas.jp' : 'https://tamaru-mall.com',
    isNew: true,
    isLimited: true,
  };
}
