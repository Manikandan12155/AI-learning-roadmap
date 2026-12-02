# Smart Canvas Grow — Feature Ratings & 10/10 Action Plan

**Overall Score:** `8.5 / 10` (★★★★☆)

---

## 1. Current Feature Ratings

| # | Feature | Score | Status | Rating | Current State / Gap |
|---|---|---|---|---|---|
| 1 | **14+ Levels / 583+ Topics Roadmap** | 9.5/10 | Best | ★★★★★ | Complete curriculum; 4 pre-existing TypeScript errors in unrelated components |
| 2 | **10-Min Active Cooldown & Anti-Cheat** | 9.0/10 | Best | ★★★★★ | Tab-visibility timer + 3-tick suspicious log + Supabase sync; no knowledge check yet |
| 3 | **Dev & AI News Feed (`daily.dev` style)** | 9.0/10 | Best | ★★★★★ | Dev.to + GNews + NewsData, 30m Supabase cache, 3m filter, dedup, 5m refresh cooldown |
| 4 | **AI Explain & Study Studio** | 9.0/10 | Best | ★★★★★ | Multi-provider AI tutor; can add quick topic quiz |
| 5 | **Battle Pass Journey & Certificates** | 8.5/10 | Best | ★★★★☆ | Reward chests & certificates; missing `onOpenCertificateModal` prop in `index.tsx` |
| 6 | **AI Lab & Colab Connect** | 8.5/10 | Best | ★★★★☆ | Hands-on labs; `colabUrl` type error in `AILabModal.tsx` |
| 7 | **AI Roles Explorer (A–Z)** | 8.5/10 | Best | ★★★★☆ | Clean 3-column UI |
| 8 | **Google Auth & Supabase Cloud Sync** | 8.5/10 | Best | ★★★★☆ | Cross-device progress sync |
| 9 | **Creator-Only Update Verification** | 8.0/10 | Best | ★★★★☆ | Email-locked (`manianuram2312@gmail.com`) + Verify & Apply modal; needs `/schedule` daily job |
| 10 | **Curriculum Verified Live Badge** | 8.0/10 | Best | ★★★★☆ | Shows last checked date under Hero clock |
| 11 | **Leaderboard & Study Schedule** | 7.5/10 | Ok | ★★★★☆ | Good engagement; no automated reminder notifications yet |
| 12 | **AI Notes & Abbreviations** | 7.0/10 | Ok | ★★★☆☆ | Useful quick reference; could be searchable |
| 13 | **Content Protection & Pre-Launch Screen** | 7.0/10 | Ok | ★★★☆☆ | Basic protection & launch gate |
| 14 | **Feedback & Legal Modals** | 6.5/10 | Ok | ★★★☆☆ | Standard utility modals |
| 15 | **Frontend News API Keys (`VITE_*`)** | 4.5/10 | Worst | ★★☆☆☆ | `VITE_GNEWS_API_KEY` & `VITE_NEWSDATA_API_KEY` exposed in client bundle |

---

## 2. Ideas to Reach 10/10

1. **Fix Pre-Existing TypeScript Errors (Quick Win — 10 mins)**
   - Fix `colabUrl` on `LabItem` in `src/components/AILabModal.tsx`
   - Fix `cobalt-sprite.tsx` string literal types
   - Pass `onOpenCertificateModal` to `BattlePassJourney` in `src/routes/index.tsx`

2. **1-Question AI Quiz Gate Before Topic Tick (Anti-Cheat 10/10)**
   - Along with the 10-minute active study cooldown, require passing 1 quick AI-generated MCQ on that topic before marking it complete.

3. **Move News API Keys to Supabase Edge Function (Security 10/10)**
   - Create a Supabase Edge Function `fetch-ai-news` that holds `GNEWS_API_KEY` & `NEWSDATA_API_KEY` as server secrets, updates `ai_news_cache`, and keeps keys 100% hidden from the browser.

4. **Daily `/schedule` Roadmap Validation (Automation 10/10)**
   - Set up a daily scheduled check to validate roadmap sections against latest AI trends and populate `public/roadmap_updates.json` automatically for creator review.

