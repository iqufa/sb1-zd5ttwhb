export function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-400 text-center py-6 text-sm">
      <p>ポイ活通知 &copy; {new Date().getFullYear()}</p>
      <p className="mt-1 text-gray-500">
        モッピー・ハピタス・貯まるモールの新着キャンペーンを自動チェック
      </p>
    </footer>
  );
}
