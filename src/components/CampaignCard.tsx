import { Campaign, SITE_CONFIGS } from '../types/campaign';

interface Props {
  campaign: Campaign;
}

function daysLeft(endDate: string): number {
  const end = new Date(endDate);
  const now = new Date();
  return Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function CampaignCard({ campaign }: Props) {
  const site = SITE_CONFIGS[campaign.site];
  const remaining = daysLeft(campaign.endDate);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${site.bgColor} ${site.color}`}>
                {site.icon} {site.name}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                {campaign.category}
              </span>
              {campaign.isNew && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500 text-white animate-pulse">
                  NEW
                </span>
              )}
              {campaign.isLimited && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                  🔥 期間限定
                </span>
              )}
            </div>
            <h3 className="font-bold text-gray-900 text-lg leading-tight">
              {campaign.title}
            </h3>
            <p className="text-gray-500 text-sm mt-1.5 line-clamp-2">
              {campaign.description}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-2xl font-extrabold text-indigo-600">
              {campaign.pointAmount}
            </div>
            {campaign.originalAmount && (
              <div className="text-sm text-gray-400 line-through">
                {campaign.originalAmount}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
          <div className="text-xs text-gray-400">
            {campaign.startDate} 〜 {campaign.endDate}
            {remaining <= 7 && remaining > 0 && (
              <span className="ml-2 text-red-500 font-semibold">
                残り{remaining}日
              </span>
            )}
            {remaining <= 0 && (
              <span className="ml-2 text-gray-400 font-semibold">終了</span>
            )}
          </div>
          <a
            href={campaign.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors"
          >
            サイトを開く →
          </a>
        </div>
      </div>
    </div>
  );
}
