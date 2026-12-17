# 墨禪 · 當代佛學學習與日常覺察 PWA

結合「佛學經文導讀、佛學心理學、即時情緒轉念、修行覺察日記、日曆回顧」的響應式 Web App，優先適配手機，可安裝為 PWA 並離線使用。
核心理念：**學理 → 應用 → 內觀 → 回顧** 的閉環。

## 快速開始

```bash
npm install
npm run dev       # 開發模式 http://localhost:5173
npm run build     # 產出靜態檔至 dist/
npm run preview   # 預覽建置結果
```

技術棧：React 18 + Vite 5 + Tailwind CSS 3 + lucide-react + date-fns。

## 部署

- **Vercel**：匯入此儲存庫即可（`vercel.json` 已設定 `npm run build` → `dist`）。
- **GitHub Pages**（已啟用）：https://yukilambo.github.io/buddhism/ 。每次推送到 `main`，`.github/workflows/deploy.yml` 會自動建置並發佈到 `gh-pages` 分支。`vite.config.js` 使用 `base: './'`，可部署於任何子路徑。

## 功能

| 頁面 | 內容 |
| --- | --- |
| 開場動畫 | 「一念微光」3.2 秒：靜止凝神 → 微光初生 → 墨韻題字 → 駐留呼吸 → 化光入頁；輕觸可略過 |
| 修持（首頁） | 每日一偈（橫排／直排、收藏、分享）、當下覺察／情緒急救三步驟（狀態選擇 → 10 秒蓮花呼吸 → 經文真諦與小行動）、每週微練習打卡、連續修持天數 |
| 經典 | 《心經》玄奘譯本全文九段；每段可切換 ① 白話翻譯 ② 核心真諦 ③ 生活一問；名詞辭典底部卡片；字體大小、白話顯示切換、金句收藏；「寫進今日日記」跨頁帶入提問 |
| 知識庫 | 整合搜尋（概念、辭典、短文、書目、我的典藏全文一次搜尋）；三階概念地圖（含金剛乘節點，連結經文與書目）；佛學心理學短文（可寫下讀後心得至日記）；名詞辭典分頁；典藏資料庫（17 筆書目，密乘儀軌標示「需傳承」；可從書目匯入原文並直接閱讀） |
| 日記 | 感恩隨喜、今日覺察、功德善行、省察與轉念、生活一問；居士精進版（早晚課、五戒自省、功過格）與完全自訂模板；存檔時對誠實的覺察給予溫和回饋；日曆以三色微光點回顧，點擊日期滑出詳情，並依月度高頻習氣推薦短文 |
| 設定 | 宣紙晨光／古剎幽光雙主題、模板切換與自訂項目、JSON 匯出／還原、清空本地資料 |

## 專案結構

```
public/
  manifest.webmanifest  sw.js  icons/
src/
  main.jsx  App.jsx  index.css        # 進入點、頁面殼層、設計系統（雙模式色彩變數、毛玻璃、微光、動畫）
  components/                          # BottomNav、Sheet（底部卡片）、Splash、LotusBreath、Segmented、Toast…
  pages/                               # Home、Scriptures、Knowledge、Journal、Settings
  store/
    AppStore.jsx                       # 全域狀態 + localStorage 持久化
    schema.js                          # 資料結構定義（預留 Firestore 路徑對應）
    libraryDb.js                       # 「我的典藏」IndexedDB 全文資料庫
  lib/                                 # 日期、辭典斷詞、分享／下載工具
  data/                                # 靜態 JSON 資料庫
    scriptures.json  glossary.json  conceptMap.json  emergencyKit.json
    articles.json  microPractices.json  dailyVerses.json  library.json
tailwind.config.js                     # 色彩 token 對應 CSS 變數、字體、圓角、動效
```

## 資料儲存

- **localStorage**（key `jz.v1`）：設定、收藏、日記（`entries[yyyy-MM-dd]`）、活動紀錄（`activity[yyyy-MM-dd]`：讀經、微練習、情緒急救）。
- **IndexedDB**（`jz-library`）：使用者自行匯入的經典文字檔全文，僅存在本機。
- **未來串接 Firestore**：`users/{uid}`（settings、favorites）、`users/{uid}/entries/{date}`、`users/{uid}/activity/{date}`；每筆皆帶 `updatedAt`，便於增量同步。

## 內容與版權說明

《心經》採玄奘譯本（公有領域）。白話翻譯、核心真諦、生活一問、概念地圖與佛學心理學短文為原創導讀文字，並註明參考書目。
受版權保護的講記與學術書籍僅收錄書目與摘要；持有原文者可於「知識庫 → 典藏資料庫 → 我的典藏」匯入本機閱讀與搜尋。

本 App 僅供學習與自我覺察參考，不能取代專業心理諮商或醫療。
