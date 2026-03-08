import { useState, useEffect } from 'react';
import { SiteName, SITE_CONFIGS } from '../types/campaign';

const SETTINGS_KEY = 'poikatsu_notification_settings';

export interface NotificationConfig {
  enabledSites: SiteName[];
  minPoints: number;
  limitedOnly: boolean;
  checkIntervalMinutes: number;
}

const DEFAULT_CONFIG: NotificationConfig = {
  enabledSites: ['moppy', 'hapitas', 'tamaru'],
  minPoints: 0,
  limitedOnly: false,
  checkIntervalMinutes: 30,
};

export function loadSettings(): NotificationConfig {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_CONFIG, ...JSON.parse(raw) } : DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
}

function saveSettings(config: NotificationConfig) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(config));
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationSettings({ isOpen, onClose }: Props) {
  const [config, setConfig] = useState<NotificationConfig>(loadSettings);

  useEffect(() => {
    saveSettings(config);
  }, [config]);

  if (!isOpen) return null;

  const toggleSite = (site: SiteName) => {
    setConfig((prev) => ({
      ...prev,
      enabledSites: prev.enabledSites.includes(site)
        ? prev.enabledSites.filter((s) => s !== site)
        : [...prev.enabledSites, site],
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">通知設定</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                監視するサイト
              </h3>
              <div className="space-y-2">
                {Object.values(SITE_CONFIGS).map((site) => (
                  <label
                    key={site.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={config.enabledSites.includes(site.id)}
                      onChange={() => toggleSite(site.id)}
                      className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-lg">{site.icon}</span>
                    <span className="font-medium text-gray-800">
                      {site.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">
                チェック間隔
              </h3>
              <select
                value={config.checkIntervalMinutes}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    checkIntervalMinutes: Number(e.target.value),
                  }))
                }
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value={15}>15分ごと</option>
                <option value={30}>30分ごと</option>
                <option value={60}>1時間ごと</option>
                <option value={120}>2時間ごと</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.limitedOnly}
                  onChange={() =>
                    setConfig((prev) => ({
                      ...prev,
                      limitedOnly: !prev.limitedOnly,
                    }))
                  }
                  className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <span className="font-medium text-gray-800">
                    期間限定キャンペーンのみ通知
                  </span>
                  <p className="text-sm text-gray-500">
                    通常還元の案件は通知しません
                  </p>
                </div>
              </label>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full mt-6 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors"
          >
            設定を保存
          </button>
        </div>
      </div>
    </div>
  );
}
