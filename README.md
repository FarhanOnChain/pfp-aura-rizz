# Pfp Aura Rizz AI

Drop an X handle → the site pulls the pfp → Gemini vision AI looks at it → aura style (12 styles) + rizz score + one-liner roast + downloadable card.

## 1. Get your free Gemini API key (2 minutes)

1. Go to https://aistudio.google.com
2. Sign in with your Google account
3. Click **Get API key** (top left / or https://aistudio.google.com/apikey)
4. Click **Create API key** → copy the key. Keep it secret, never post it publicly.

Free tier is enough to launch. If it ever rate-limits, wait a minute or upgrade in Google AI Studio.

## 2. Deploy on Vercel

### Easiest: GitHub + Vercel
1. Create a new GitHub repo and upload/push this folder's contents (not `node_modules`).
2. Go to https://vercel.com → **Add New → Project** → import that repo.
3. Framework preset: **Next.js** (auto-detected). Root directory: `./`
4. Before clicking Deploy, open **Environment Variables** and add:
   - Name: `GEMINI_API_KEY`
   - Value: your key from step 1
5. Click **Deploy**. Your live link will be like `https://your-project.vercel.app`

### Or Vercel CLI
```bash
npm i -g vercel
cd pfp-aura-vercel
vercel
# then add the key:
vercel env add GEMINI_API_KEY
vercel --prod
```

### Important
- If you add/change `GEMINI_API_KEY` after deploying, you must **redeploy** (Vercel → Deployments → ⋯ → Redeploy) for it to take effect.
- Optional env var: `GEMINI_MODEL` (default `gemini-2.5-flash`, falls back to `gemini-2.0-flash`).

## 3. Run locally (optional)
```bash
cp .env.example .env.local   # paste your key into .env.local
npm install
npm run dev
# open http://localhost:3000
```

## How it works
- Pfp fetch: wp.com Photon CDN chain (`i0/i1/i2.wp.com/unavatar.io/x/<handle>`) with unavatar fallback, server-side.
- Judging: image sent to Gemini vision (`generativelanguage.googleapis.com`) with the 12-style prompt.
- Hard rules enforced in code (`app/api/judge/route.js`), not just the prompt:
  - giga chad 91-99 · final boss 81-90 · king 80-85 (boys) · queen 78-84 (girls) · main character 71-80 · playboy 69 exactly (boys) · villain 66-77 · side chick 44-55 (girls) · nerd 30-43 · npc 21-33 · wannabe 12-29 · simp 9-22 (boys)
  - Girls never get king/playboy/giga/simp; boys never get queen/side chick; unsure gender gets a neutral style.
- No database / no history. Download card is drawn in the browser (canvas), copy roast uses clipboard.
