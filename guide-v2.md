# aura site link-preview fix — 2 minute upload

Why: the live site has no og:image / twitter card, so posting
https://ctaurafarming.vercel.app on X shows a bare link card.
This pack adds the +999 preview image above.

Upload (same drag as before, only these files change):
1. Unzip aura-og-update-v2.zip
2. GitHub repo pfp-aura-rizz -> Add file -> Upload files
3. Drag the `app` folder in (contains layout.js, opengraph-image.png, twitter-image.png)
4. Commit. Vercel redeploys itself. No env var changes.
5. Test: paste the link in a draft X post / DM — preview card should show the image.
   X caches previews, so test with the plain link first; if stale, it refreshes on its own.

Launch slot: today 12-1pm Dhaka. First reply: your own result card.
