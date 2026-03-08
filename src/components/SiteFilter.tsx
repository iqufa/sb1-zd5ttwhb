import { SiteName, SITE_CONFIGS } from '../types/campaign';

interface Props {
  selected: SiteName | null;
  onSelect: (site: SiteName | null) => void;
  limitedOnly: boolean;
  onToggleLimited: () => void;
}

export function SiteFilter({ selected, onSelect, limitedOnly, onToggleLimited }: Props) {
  const sites = Object.values(SITE_CONFIGS);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() => onSelect(null)}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
          selected === null
            ? 'bg-indigo-600 text-white shadow-md'
            : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
        }`}
      >
        すべて
      </button>
      {sites.map((site) => (
        <button
          key={site.id}
          onClick={() => onSelect(site.id)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            selected === site.id
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          {site.icon} {site.name}
        </button>
      ))}
      <div className="ml-auto">
        <button
          onClick={onToggleLimited}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            limitedOnly
              ? 'bg-red-500 text-white shadow-md'
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          🔥 期間限定のみ
        </button>
      </div>
    </div>
  );
}
