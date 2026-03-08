import axios from 'axios';
import { Campaign, SiteName } from '../types/campaign';

function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

function futureDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function makeId(site: SiteName, title: string, idx: number): string {
  return `${site}-${title.replace(/\s+/g, '').slice(0, 30)}-${idx}`;
}

function parseHtml(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

function textOf(el: Element | null | undefined): string {
  return (el?.textContent ?? '').trim();
}

// ─── モッピー ────────────────────────────────────
export async function scrapeMoppy(): Promise<Campaign[]> {
  const res = await axios.get('/api/moppy/ad/ranking/', {
    responseType: 'text',
    timeout: 10000,
  });
  const doc = parseHtml(res.data);

  const campaigns: Campaign[] = [];
  const items = doc.querySelectorAll('.a-item, .item-box, .ad-item, .ranking-item, [class*="item"]');

  if (items.length === 0) {
    // Fallback: try generic link patterns
    const links = doc.querySelectorAll('a[href*="/ad/"]');
    links.forEach((a, i) => {
      if (i >= 20) return;
      const title = textOf(a);
      if (!title || title.length < 3) return;

      const pointEl = a.closest('div, li, article')?.querySelector(
        '[class*="point"], [class*="price"], [class*="amount"], strong, .num'
      );
      const point = textOf(pointEl) || '---';

      campaigns.push({
        id: makeId('moppy', title, i),
        site: 'moppy',
        title,
        description: '',
        pointAmount: point.includes('P') || point.includes('pt') || point.includes('%') ? point : `${point}P`,
        category: 'ネットショッピング',
        startDate: todayStr(),
        endDate: futureDate(14),
        url: `https://pc.moppy.jp${(a as HTMLAnchorElement).getAttribute('href') ?? ''}`,
        isNew: true,
        isLimited: false,
      });
    });
  } else {
    items.forEach((item, i) => {
      if (i >= 20) return;
      const titleEl = item.querySelector(
        '.a-item__name, .item-name, .ad-name, h3, h4, .title, [class*="name"], [class*="title"]'
      );
      const title = textOf(titleEl);
      if (!title) return;

      const pointEl = item.querySelector(
        '.a-item__point, .item-point, .point, [class*="point"], [class*="price"], strong'
      );
      const point = textOf(pointEl) || '---';

      const descEl = item.querySelector(
        '.a-item__desc, .description, .desc, [class*="desc"], p'
      );
      const desc = textOf(descEl);

      const linkEl = item.querySelector('a');
      const href = linkEl?.getAttribute('href') ?? '';

      const isLimited = item.innerHTML.includes('期間限定') ||
        item.innerHTML.includes('UP') ||
        item.innerHTML.includes('アップ');

      campaigns.push({
        id: makeId('moppy', title, i),
        site: 'moppy',
        title,
        description: desc,
        pointAmount: point.includes('P') || point.includes('pt') || point.includes('%') ? point : `${point}P`,
        category: guessCategory(title + ' ' + desc),
        startDate: todayStr(),
        endDate: futureDate(14),
        url: href.startsWith('http') ? href : `https://pc.moppy.jp${href}`,
        isNew: true,
        isLimited,
      });
    });
  }

  return campaigns;
}

// ─── ハピタス ────────────────────────────────────
export async function scrapeHapitas(): Promise<Campaign[]> {
  const res = await axios.get('/api/hapitas/ranking/', {
    responseType: 'text',
    timeout: 10000,
  });
  const doc = parseHtml(res.data);

  const campaigns: Campaign[] = [];
  const items = doc.querySelectorAll(
    '.shp_list_item, .ranking_item, .ad-item, [class*="item"], [class*="card"]'
  );

  if (items.length === 0) {
    const links = doc.querySelectorAll('a[href*="/item/"]');
    links.forEach((a, i) => {
      if (i >= 20) return;
      const title = textOf(a);
      if (!title || title.length < 3) return;

      const container = a.closest('div, li, article');
      const pointEl = container?.querySelector(
        '[class*="point"], [class*="price"], strong, .num'
      );
      const point = textOf(pointEl) || '---';

      campaigns.push({
        id: makeId('hapitas', title, i),
        site: 'hapitas',
        title,
        description: '',
        pointAmount: point.includes('pt') || point.includes('%') ? point : `${point}pt`,
        category: 'ネットショッピング',
        startDate: todayStr(),
        endDate: futureDate(14),
        url: `https://hapitas.jp${(a as HTMLAnchorElement).getAttribute('href') ?? ''}`,
        isNew: true,
        isLimited: false,
      });
    });
  } else {
    items.forEach((item, i) => {
      if (i >= 20) return;
      const titleEl = item.querySelector(
        '.shp_list_item_name, .item-name, h3, h4, [class*="name"], [class*="title"]'
      );
      const title = textOf(titleEl);
      if (!title) return;

      const pointEl = item.querySelector(
        '.shp_list_item_point, [class*="point"], [class*="price"], strong'
      );
      const point = textOf(pointEl) || '---';

      const descEl = item.querySelector('.description, .desc, [class*="desc"], p');
      const desc = textOf(descEl);

      const linkEl = item.querySelector('a');
      const href = linkEl?.getAttribute('href') ?? '';

      const isLimited = item.innerHTML.includes('期間限定') ||
        item.innerHTML.includes('UP') ||
        item.innerHTML.includes('増量');

      campaigns.push({
        id: makeId('hapitas', title, i),
        site: 'hapitas',
        title,
        description: desc,
        pointAmount: point.includes('pt') || point.includes('%') ? point : `${point}pt`,
        category: guessCategory(title + ' ' + desc),
        startDate: todayStr(),
        endDate: futureDate(14),
        url: href.startsWith('http') ? href : `https://hapitas.jp${href}`,
        isNew: true,
        isLimited,
      });
    });
  }

  return campaigns;
}

// ─── 貯まるモール ────────────────────────────────
export async function scrapeTamaru(): Promise<Campaign[]> {
  const res = await axios.get('/api/tamaru/', {
    responseType: 'text',
    timeout: 10000,
  });
  const doc = parseHtml(res.data);

  const campaigns: Campaign[] = [];
  const items = doc.querySelectorAll(
    '.shop-item, .store-item, [class*="item"], [class*="shop"], [class*="card"]'
  );

  if (items.length === 0) {
    const links = doc.querySelectorAll('a');
    links.forEach((a, i) => {
      if (i >= 30) return;
      const title = textOf(a);
      if (!title || title.length < 3 || title.length > 60) return;

      const container = a.closest('div, li, article');
      const pointEl = container?.querySelector(
        '[class*="point"], [class*="rate"], [class*="price"], strong'
      );
      const point = textOf(pointEl);
      if (!point) return;

      campaigns.push({
        id: makeId('tamaru', title, i),
        site: 'tamaru',
        title,
        description: '',
        pointAmount: point.includes('%') ? point : `${point}還元`,
        category: 'ネットショッピング',
        startDate: todayStr(),
        endDate: futureDate(30),
        url: `https://tamaru-mall.com${(a as HTMLAnchorElement).getAttribute('href') ?? ''}`,
        isNew: true,
        isLimited: false,
      });
    });
  } else {
    items.forEach((item, i) => {
      if (i >= 20) return;
      const titleEl = item.querySelector(
        'h3, h4, [class*="name"], [class*="title"], a'
      );
      const title = textOf(titleEl);
      if (!title) return;

      const pointEl = item.querySelector(
        '[class*="point"], [class*="rate"], [class*="price"], strong'
      );
      const point = textOf(pointEl) || '---';

      const linkEl = item.querySelector('a');
      const href = linkEl?.getAttribute('href') ?? '';

      const isLimited = item.innerHTML.includes('期間限定') ||
        item.innerHTML.includes('UP') ||
        item.innerHTML.includes('増量');

      campaigns.push({
        id: makeId('tamaru', title, i),
        site: 'tamaru',
        title,
        description: '',
        pointAmount: point.includes('%') || point.includes('還元') ? point : `${point}還元`,
        category: guessCategory(title),
        startDate: todayStr(),
        endDate: futureDate(30),
        url: href.startsWith('http') ? href : `https://tamaru-mall.com${href}`,
        isNew: true,
        isLimited,
      });
    });
  }

  return campaigns;
}

// ─── カテゴリ推定 ────────────────────────────────
function guessCategory(text: string): string {
  const map: [RegExp, string][] = [
    [/カード|クレジット/, 'クレジットカード'],
    [/証券|口座|FX|投資|NISA|納税/, '金融・投資'],
    [/旅行|ホテル|じゃらん|楽天トラベル|航空|HIS/, '旅行・ホテル'],
    [/ゲーム|アプリ/, 'アプリ・ゲーム'],
    [/美容|コスメ|脱毛|エステ|健康/, '美容・健康'],
    [/ピザ|グルメ|食品|食材|ウォーター/, '食品・グルメ'],
    [/光回線|Wi-?Fi|SIM|携帯|通信|モバイル/, '通信・光回線'],
    [/動画|配信|サブスク|U-NEXT|Hulu/, 'サブスクリプション'],
    [/不動産|マンション|引越/, '不動産'],
  ];

  for (const [re, cat] of map) {
    if (re.test(text)) return cat;
  }
  return 'ネットショッピング';
}

// ─── 全サイト一括取得 ────────────────────────────
export async function scrapeAll(): Promise<{ site: SiteName; campaigns: Campaign[]; error?: string }[]> {
  const results = await Promise.allSettled([
    scrapeMoppy(),
    scrapeHapitas(),
    scrapeTamaru(),
  ]);

  const sites: SiteName[] = ['moppy', 'hapitas', 'tamaru'];

  return results.map((r, i) => {
    if (r.status === 'fulfilled') {
      return { site: sites[i], campaigns: r.value };
    }
    return { site: sites[i], campaigns: [], error: (r.reason as Error).message };
  });
}
