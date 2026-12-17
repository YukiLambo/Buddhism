/**
 * 本機資料結構（localStorage key: "jz.v1"）
 *
 * 設計上預留串接 Firebase Firestore：
 *   users/{uid}                 → settings, favorites
 *   users/{uid}/entries/{date}  → entries[date]（日記）
 *   users/{uid}/activity/{date} → activity[date]（讀經、微練習、情緒急救紀錄）
 * 每筆 entry / activity 皆以 yyyy-MM-dd 為鍵、帶 updatedAt，便於日後增量同步。
 */
export const STORAGE_KEY = 'jz.v1';
export const SCHEMA_VERSION = 1;

export const defaultSettings = {
  theme: typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  template: 'mindful', // mindful 日常正念版 | devoted 居士精進版 | custom 完全自訂
  scoring: false, // 功過格計分（僅居士精進版）
  customItems: [
    { id: 'c1', label: '靜坐十分鐘' },
    { id: 'c2', label: '念佛一百聲' },
  ],
  fontScale: 1,
  showPlain: true,
};

export const defaultState = () => ({
  version: SCHEMA_VERSION,
  settings: { ...defaultSettings },
  favorites: [], // { id, text, source, savedAt }
  entries: {}, // [date]: Entry
  activity: {}, // [date]: { read: string[], practice: boolean, sos: string[], updatedAt }
});

export const emptyEntry = (date) => ({
  date,
  gratitude: [''],
  merits: { tags: [], note: '' },
  reflections: [], // { tag, event, reframe }
  answers: [], // { prompt, answer }
  insight: '', // 今日覺察（自由書寫）
  rituals: { morning: false, evening: false, chanting: false },
  recitation: 0, // 持咒／念佛次數
  precepts: {}, // [index]: 'good' | 'notice'
  custom: {}, // [customItemId]: boolean
  updatedAt: null,
});

export const MERIT_TAGS = ['布施', '助人', '護生', '讚歎他人', '耐心傾聽', '環保惜物', '誦經迴向', '孝親'];
export const HABIT_TAGS = ['急躁', '焦慮', '比較', '抱怨', '貪求', '懶散', '自我批評', '執著', '妄語', '生氣'];
export const PRECEPTS = ['不殺生', '不偷盜', '不邪淫', '不妄語', '不飲酒'];
export const RITUALS = [
  { key: 'morning', label: '早課' },
  { key: 'evening', label: '晚課' },
  { key: 'chanting', label: '誦經' },
];

// 習氣標籤 → 推薦文章標籤
export const TAG_TO_ARTICLE = {
  急躁: '情緒管理', 焦慮: '情緒管理', 生氣: '情緒管理', 抱怨: '情緒管理',
  比較: '關係', 妄語: '關係',
  貪求: '無常', 執著: '無常',
  懶散: '專注',
  自我批評: '自我慈悲',
};

export const GENTLE_MESSAGES = [
  '能看見習氣生起，就是智慧的開始。',
  '誠實地看見自己，本身就是一種勇氣。',
  '烏雲來去，天空始終都在。',
  '今天的覺察，是明天轉念的種子。',
  '願你對自己，也像對好朋友一樣溫柔。',
];

export const isEntryMeaningful = (e) =>
  !!e && (
    e.gratitude?.some((g) => g.trim()) ||
    e.merits?.tags?.length || e.merits?.note?.trim() ||
    e.reflections?.some((r) => r.tag || r.event?.trim() || r.reframe?.trim()) ||
    e.answers?.some((a) => a.answer?.trim()) ||
    e.insight?.trim() ||
    Object.values(e.rituals || {}).some(Boolean) ||
    e.recitation > 0 ||
    Object.keys(e.precepts || {}).length ||
    Object.values(e.custom || {}).some(Boolean)
  );
