import { useState, useCallback, useEffect, useRef } from 'react';
import { Campaign, SiteName } from '../types/campaign';
import {
  fetchCampaigns,
  fetchCampaignsSync,
  getNewCampaigns,
  markCampaignsAsSeen,
  simulateNewCampaign,
  clearCache,
} from '../services/campaignService';
import { sendCampaignNotification, getNotificationPermission } from '../services/notificationService';
import { SiteFilter } from './SiteFilter';
import { CampaignCard } from './CampaignCard';
import { NewCampaignBanner } from './NewCampaignBanner';
import { SimulateButton } from './SimulateButton';

export function MainContent() {
  const [siteFilter, setSiteFilter] = useState<SiteName | null>(null);
  const [limitedOnly, setLimitedOnly] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [newCount, setNewCount] = useState(0);
  const [extraCampaigns, setExtraCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastFetched, setLastFetched] = useState<string | null>(null);
  const fetchingRef = useRef(false);

  const loadCampaigns = useCallback(async () => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    setLoading(true);

    try {
      const data = await fetchCampaigns({
        site: siteFilter ?? undefined,
        limitedOnly,
      });
      setCampaigns([...extraCampaigns, ...data]);
      setNewCount(
        getNewCampaigns().length +
          extraCampaigns.filter((c) => c.isNew).length
      );
      setLastFetched(new Date().toLocaleTimeString('ja-JP'));
    } catch {
      // フォールバック: 同期版を使用
      const data = fetchCampaignsSync({
        site: siteFilter ?? undefined,
        limitedOnly,
      });
      setCampaigns([...extraCampaigns, ...data]);
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  }, [siteFilter, limitedOnly, extraCampaigns]);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  const handleRefresh = async () => {
    clearCache();
    await loadCampaigns();
  };

  const handleDismissNew = () => {
    const allCampaigns = [...extraCampaigns, ...campaigns];
    markCampaignsAsSeen(allCampaigns);
    setExtraCampaigns((prev) => prev.map((c) => ({ ...c, isNew: false })));
    setNewCount(0);
  };

  const handleSimulate = () => {
    const newCampaign = simulateNewCampaign();
    setExtraCampaigns((prev) => [newCampaign, ...prev]);

    if (getNotificationPermission() === 'granted') {
      sendCampaignNotification(newCampaign);
    }
  };

  const filtered = campaigns.filter((c) => {
    if (siteFilter && c.site !== siteFilter) return false;
    if (limitedOnly && !c.isLimited) return false;
    return true;
  });

  return (
    <main className="bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
        <NewCampaignBanner count={newCount} onDismiss={handleDismissNew} />

        <SiteFilter
          selected={siteFilter}
          onSelect={setSiteFilter}
          limitedOnly={limitedOnly}
          onToggleLimited={() => setLimitedOnly((v) => !v)}
        />

        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {loading ? '取得中...' : `${filtered.length}件のキャンペーン`}
          </p>
          <div className="flex items-center gap-3">
            {lastFetched && (
              <span className="text-xs text-gray-400">
                最終取得: {lastFetched}
              </span>
            )}
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400 font-medium"
            >
              {loading ? '取得中...' : '再取得'}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {loading && campaigns.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="animate-spin text-5xl mb-4">&#9696;</div>
              <p className="text-lg font-medium">キャンペーンを取得中...</p>
              <p className="text-sm mt-1">ポイントサイトからデータを取得しています</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-5xl mb-4">&#x1F4ED;</p>
              <p className="text-lg font-medium">該当するキャンペーンがありません</p>
              <p className="text-sm mt-1">フィルター条件を変更してみてください</p>
            </div>
          ) : (
            filtered.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))
          )}
        </div>
      </div>

      <SimulateButton onSimulate={handleSimulate} />
    </main>
  );
}
