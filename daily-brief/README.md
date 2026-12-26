# The Daily Brief
Public independent newspaper in /daily-brief/. Do not modify portfolio root or commit subscriber information.

Daily issue: create editions/YYYY-MM-DD.json matching the initial issue schema: date,label,number,cutoff,articles[{id,desk,kind,date,title,dek,body:string[],sources:[label,url][] }],script,audio (null unless an actual publicly accessible recording). Append the entry to editions.json and set latest; preserve earlier entries. The website loads the index and issue dynamically. For future static fallback updates rebuild index.html. Use a scoped service worker; installation requires HTTPS. Device narration is used until an actual recorded audio file can be uploaded.

Freshness policy: every online open and foreground resume must request a fresh edition index and dated issue (no-store with a unique query parameter). Do not show saved issue data before the online request succeeds or fails. Cached data is an explicitly labelled offline fallback only. Service workers may cache versioned static assets but must not serve stale edition JSON. Preserve this behaviour during future redesigns. Do not change the stable public URL.

Reader navigation: save each article's originating front-page history entry, exact scroll offset, clicked headline and search/filter state. Use history.back when the originating page is known, otherwise a safe same-site return link. Restore after the fresh edition has rendered and the layout is visible. Do not bypass the freshness policy when returning from an article.

Audio playback: prefer real recorded audio when the issue contains a valid audio URL. Otherwise use device narration initiated synchronously by the Listen button, with explicit playback state and error reporting. Never silently cancel playback on an unchanged edition refresh. Do not claim device narration is an uploaded podcast recording.

Standalone refresh: the masthead and article toolbar have a Refresh control, foreground resume/focus and reconnect recheck the edition, and a foreground-only fallback timer covers missed iOS resume events. Publish a complete dated JSON and its editions.json index update in one commit, then verify the deployed raw index and issue and the latest front page. If no current-day edition is published, the status explicitly names the latest published date. Preserve bookmarks, dark theme and old date-specific article links on cache upgrades.

## Reader and home-screen QA (v8)
- Versioned app shell is precached including the reader. Cached edition content can render immediately, while fresh JSON is checked in the background. The worker never serves stale JSON. Pinning an archive or story must preserve its date.
- Tap a story below the fold, then Back to newspaper; the exact anchor and filter state should be restored. Manual Refresh in both locations must not clear bookmarks or scroll. Open the archive and verify the issue number remains pinned. Test reconnect and offline after viewing an edition, including an article URL that was never opened before.
- The Morning Dispatch uses the device's text-to-speech when no audio file is supplied. Browser voice availability varies; transcript is always the fallback. Don't advertise a recording unless a playable audio file exists. Check Listen, Pause, Resume, Stop, speed and transcript on a physical iPhone before calling device playback verified.

Reading progress is local-only: mark a story read or unread explicitly, see count for each edition, and Continue reading resumes the last unfinished story from its saved device scroll position.
