import { useState, useCallback, useEffect } from 'react';
import { Campaign, SiteName } from '../types/campaign';
import {
  fetchCampaigns,
  getNewCampaigns,
  markCampaignsAsSeen,
  simulateNewCampaign,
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

  const loadCampaigns = useCallback(() => {
    const data = fetchCampaigns({
      site: siteFilter ?? undefined,
      limitedOnly,
    });
    setCampaigns([...extraCampaigns, ...data]);
    setNewCount(
      getNewCampaigns().length +
        extraCampaigns.filter((c) => c.isNew).length
    );
  }, [siteFilter, limitedOnly, extraCampaigns]);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  const handleDismissNew = () => {
    const allCampaigns = [...extraCampaigns, ...fetchCampaigns()];
    markCampaignsAsSeen(allCampaigns);
    setExtraCampaigns((prev) => prev.map((c) => ({ ...c, isNew: false })));
    setNewCount(0);
    loadCampaigns();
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
            {filtered.length}件のキャンペーン
          </p>
        </div>

        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-5xl mb-4">📭</p>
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
