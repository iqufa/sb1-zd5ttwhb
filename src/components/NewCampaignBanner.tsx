
interface Props {
  count: number;
  onDismiss: () => void;
}

export function NewCampaignBanner({ count, onDismiss }: Props) {
  if (count === 0) return null;

  return (
    <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl p-4 shadow-lg flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-2xl">🔔</span>
        <div>
          <p className="font-bold text-lg">
            新着{count}件のキャンペーン！
          </p>
          <p className="text-red-100 text-sm">
            期間限定の特別還元を見逃さないでください
          </p>
        </div>
      </div>
      <button
        onClick={onDismiss}
        className="bg-white/20 hover:bg-white/30 backdrop-blur px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        確認済み
      </button>
    </div>
  );
}
