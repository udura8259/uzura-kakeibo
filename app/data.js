// Seed data: categories, monthly budgets and example transactions.
// All figures are sample data so the site shows real numbers on first load.
// The user can edit or delete everything; changes persist in localStorage.

export const CATEGORIES = {
  expense: [
    { id: 'food', name: '食費', color: '#e07856' },
    { id: 'housing', name: '住居費', color: '#8a6fb8' },
    { id: 'utility', name: '水道・光熱費', color: '#d9a441' },
    { id: 'comm', name: '通信費', color: '#5b8db8' },
    { id: 'transport', name: '交通費', color: '#4f9d69' },
    { id: 'daily', name: '日用品', color: '#c98bb8' },
    { id: 'fun', name: '娯楽・交際費', color: '#e0789a' },
    { id: 'medical', name: '医療・健康', color: '#7fb069' },
    { id: 'education', name: '教育・書籍', color: '#6a8caf' },
    { id: 'other', name: 'その他', color: '#9a8a7a' },
  ],
  income: [
    { id: 'salary', name: '給与', color: '#4f9d69' },
    { id: 'side', name: '副業', color: '#5b8db8' },
    { id: 'other-income', name: 'その他収入', color: '#d9a441' },
  ],
};

export const DEFAULT_BUDGETS = {
  food: 45000,
  housing: 78000,
  utility: 18000,
  comm: 12000,
  transport: 15000,
  daily: 10000,
  fun: 20000,
  medical: 8000,
  education: 5000,
  other: 10000,
};

export const DEFAULT_GOALS = [
  { id: 'goal-emergency', name: '生活防衛資金', target: 600000, saved: 420000, note: 'いざという時の備え' },
  { id: 'goal-travel', name: '家族旅行（沖縄）', target: 180000, saved: 95000, note: '2027年春に行く予定' },
  { id: 'goal-pc', name: '新しいパソコン', target: 150000, saved: 60000, note: '仕事用の買い替え' },
];

// Sample transactions: Sep–Nov 2026. Amounts are in yen.
export const SEED_TRANSACTIONS = [
  // ---- 2026-06 ----
  { id: 't-0601', date: '2026-06-01', type: 'expense', category: 'housing', amount: 78000, memo: '家賃（6月分）' },
  { id: 't-0602', date: '2026-06-05', type: 'expense', category: 'utility', amount: 10980, memo: '電気・ガス代' },
  { id: 't-0603', date: '2026-06-10', type: 'expense', category: 'food', amount: 12400, memo: 'スーパー（まとめ買い3回分）' },
  { id: 't-0604', date: '2026-06-12', type: 'expense', category: 'transport', amount: 6200, memo: '定期券（通勤）' },
  { id: 't-0605', date: '2026-06-18', type: 'expense', category: 'fun', amount: 7300, memo: '外食（家族）' },
  { id: 't-0606', date: '2026-06-25', type: 'income', category: 'salary', amount: 285000, memo: '給与（6月分）' },
  { id: 't-0607', date: '2026-06-27', type: 'expense', category: 'comm', amount: 11200, memo: 'スマホ＋光回線' },
  { id: 't-0608', date: '2026-06-28', type: 'expense', category: 'daily', amount: 3100, memo: 'ドラッグストア' },
  // ---- 2026-07 ----
  { id: 't-0701', date: '2026-07-01', type: 'expense', category: 'housing', amount: 78000, memo: '家賃（7月分）' },
  { id: 't-0702', date: '2026-07-04', type: 'expense', category: 'utility', amount: 13200, memo: '電気・ガス代（冷房）' },
  { id: 't-0703', date: '2026-07-08', type: 'expense', category: 'food', amount: 13800, memo: 'スーパー（まとめ買い3回分）' },
  { id: 't-0704', date: '2026-07-11', type: 'expense', category: 'transport', amount: 6200, memo: '定期券（通勤）' },
  { id: 't-0705', date: '2026-07-16', type: 'expense', category: 'fun', amount: 8900, memo: '夏祭り＋外食' },
  { id: 't-0706', date: '2026-07-25', type: 'income', category: 'salary', amount: 285000, memo: '給与（7月分）' },
  { id: 't-0707', date: '2026-07-27', type: 'expense', category: 'comm', amount: 11200, memo: 'スマホ＋光回線' },
  { id: 't-0708', date: '2026-07-29', type: 'income', category: 'side', amount: 6000, memo: 'フリマ売上' },
  // ---- 2026-08 ----
  { id: 't-0801', date: '2026-08-01', type: 'expense', category: 'housing', amount: 78000, memo: '家賃（8月分）' },
  { id: 't-0802', date: '2026-08-03', type: 'expense', category: 'utility', amount: 14800, memo: '電気・ガス代（冷房）' },
  { id: 't-0803', date: '2026-08-07', type: 'expense', category: 'food', amount: 14200, memo: 'スーパー（まとめ買い3回分）' },
  { id: 't-0804', date: '2026-08-10', type: 'expense', category: 'transport', amount: 6200, memo: '定期券（通勤）' },
  { id: 't-0805', date: '2026-08-14', type: 'expense', category: 'fun', amount: 12000, memo: '帰省のお土産・外食' },
  { id: 't-0806', date: '2026-08-25', type: 'income', category: 'salary', amount: 285000, memo: '給与（8月分）' },
  { id: 't-0807', date: '2026-08-27', type: 'expense', category: 'comm', amount: 11200, memo: 'スマホ＋光回線' },
  { id: 't-0808', date: '2026-08-30', type: 'expense', category: 'medical', amount: 2600, memo: '薬局（常備薬）' },
  // ---- 2026-09 ----
  { id: 't-0901', date: '2026-09-01', type: 'expense', category: 'housing', amount: 78000, memo: '家賃（9月分）' },
  { id: 't-0902', date: '2026-09-03', type: 'expense', category: 'food', amount: 3850, memo: 'スーパー（週末まとめ買い）' },
  { id: 't-0903', date: '2026-09-05', type: 'expense', category: 'utility', amount: 12480, memo: '電気・ガス代' },
  { id: 't-0904', date: '2026-09-07', type: 'expense', category: 'food', amount: 2980, memo: 'スーパー（平日）' },
  { id: 't-0905', date: '2026-09-10', type: 'expense', category: 'transport', amount: 6200, memo: '定期券（通勤）' },
  { id: 't-0906', date: '2026-09-12', type: 'expense', category: 'fun', amount: 5400, memo: '映画＋カフェ（友人と）' },
  { id: 't-0907', date: '2026-09-15', type: 'expense', category: 'food', amount: 4120, memo: 'スーパー（週末まとめ買い）' },
  { id: 't-0908', date: '2026-09-18', type: 'expense', category: 'daily', amount: 2760, memo: 'ドラッグストア' },
  { id: 't-0909', date: '2026-09-20', type: 'expense', category: 'food', amount: 3560, memo: 'スーパー（平日）' },
  { id: 't-0910', date: '2026-09-22', type: 'expense', category: 'medical', amount: 3200, memo: '歯科検診' },
  { id: 't-0911', date: '2026-09-25', type: 'income', category: 'salary', amount: 285000, memo: '給与（9月分）' },
  { id: 't-0912', date: '2026-09-26', type: 'expense', category: 'food', amount: 4980, memo: 'スーパー＋お米' },
  { id: 't-0913', date: '2026-09-27', type: 'expense', category: 'comm', amount: 11200, memo: 'スマホ＋光回線' },
  { id: 't-0914', date: '2026-09-28', type: 'income', category: 'side', amount: 8500, memo: 'フリマ売上' },
  { id: 't-0915', date: '2026-09-29', type: 'expense', category: 'fun', amount: 6800, memo: '外食（家族）' },
  { id: 't-0916', date: '2026-09-30', type: 'expense', category: 'education', amount: 2400, memo: '書籍2冊' },
  // ---- 2026-10 ----
  { id: 't-1001', date: '2026-10-01', type: 'expense', category: 'housing', amount: 78000, memo: '家賃（10月分）' },
  { id: 't-1002', date: '2026-10-02', type: 'expense', category: 'food', amount: 4210, memo: 'スーパー（週末まとめ買い）' },
  { id: 't-1003', date: '2026-10-04', type: 'expense', category: 'utility', amount: 11860, memo: '電気・ガス代' },
  { id: 't-1004', date: '2026-10-06', type: 'expense', category: 'transport', amount: 6200, memo: '定期券（通勤）' },
  { id: 't-1005', date: '2026-10-09', type: 'expense', category: 'food', amount: 3120, memo: 'スーパー（平日）' },
  { id: 't-1006', date: '2026-10-11', type: 'expense', category: 'daily', amount: 3540, memo: 'ドラッグストア＋日用品' },
  { id: 't-1007', date: '2026-10-14', type: 'expense', category: 'fun', amount: 4200, memo: 'カフェ＋雑貨' },
  { id: 't-1008', date: '2026-10-16', type: 'expense', category: 'food', amount: 3980, memo: 'スーパー（週末まとめ買い）' },
  { id: 't-1009', date: '2026-10-19', type: 'expense', category: 'medical', amount: 1850, memo: '風邪薬・のど飴' },
  { id: 't-1010', date: '2026-10-22', type: 'expense', category: 'food', amount: 2890, memo: 'スーパー（平日）' },
  { id: 't-1011', date: '2026-10-24', type: 'expense', category: 'fun', amount: 9200, memo: '外食（誕生日）' },
  { id: 't-1012', date: '2026-10-25', type: 'income', category: 'salary', amount: 285000, memo: '給与（10月分）' },
  { id: 't-1013', date: '2026-10-26', type: 'expense', category: 'food', amount: 4760, memo: 'スーパー＋お米' },
  { id: 't-1014', date: '2026-10-27', type: 'expense', category: 'comm', amount: 11200, memo: 'スマホ＋光回線' },
  { id: 't-1015', date: '2026-10-28', type: 'income', category: 'side', amount: 12000, memo: '副業（ライティング）' },
  { id: 't-1016', date: '2026-10-30', type: 'expense', category: 'education', amount: 1980, memo: 'オンライン講座' },
  // ---- 2026-11 ----
  { id: 't-1101', date: '2026-11-01', type: 'expense', category: 'housing', amount: 78000, memo: '家賃（11月分）' },
  { id: 't-1102', date: '2026-11-02', type: 'expense', category: 'food', amount: 4320, memo: 'スーパー（週末まとめ買い）' },
  { id: 't-1103', date: '2026-11-03', type: 'expense', category: 'utility', amount: 14230, memo: '電気・ガス代（暖房）' },
  { id: 't-1104', date: '2026-11-05', type: 'expense', category: 'transport', amount: 6200, memo: '定期券（通勤）' },
  { id: 't-1105', date: '2026-11-06', type: 'expense', category: 'food', amount: 3180, memo: 'スーパー（平日）' },
  { id: 't-1106', date: '2026-11-08', type: 'expense', category: 'daily', amount: 2980, memo: 'ドラッグストア' },
  { id: 't-1107', date: '2026-11-09', type: 'expense', category: 'fun', amount: 3600, memo: 'カフェ（友人と）' },
  { id: 't-1108', date: '2026-11-11', type: 'expense', category: 'food', amount: 3890, memo: 'スーパー（週末まとめ買い）' },
  { id: 't-1109', date: '2026-11-13', type: 'expense', category: 'food', amount: 1240, memo: 'コンビニ（昼食）' },
  { id: 't-1110', date: '2026-11-15', type: 'expense', category: 'medical', amount: 4200, memo: 'インフルエンザ予防接種' },
  { id: 't-1111', date: '2026-11-17', type: 'expense', category: 'food', amount: 3560, memo: 'スーパー（平日）' },
  { id: 't-1112', date: '2026-11-19', type: 'expense', category: 'fun', amount: 5800, memo: '外食（家族）' },
  { id: 't-1113', date: '2026-11-21', type: 'expense', category: 'food', amount: 4680, memo: 'スーパー＋お米' },
  { id: 't-1114', date: '2026-11-23', type: 'expense', category: 'daily', amount: 2120, memo: '日用品（洗剤など）' },
  { id: 't-1115', date: '2026-11-25', type: 'income', category: 'salary', amount: 285000, memo: '給与（11月分）' },
  { id: 't-1116', date: '2026-11-25', type: 'income', category: 'side', amount: 15000, memo: '副業（アンケート・調査）' },
  { id: 't-1117', date: '2026-11-26', type: 'expense', category: 'food', amount: 2960, memo: 'スーパー（平日）' },
];

export function categoryById(type, id) {
  return CATEGORIES[type].find((c) => c.id === id) ?? { id, name: '不明', color: '#9a8a7a' };
}
