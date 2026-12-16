import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const STYLES = {
  "giga chad":       { min: 91, max: 99, gender: "male" },
  "final boss":      { min: 81, max: 90, gender: null },
  "king":            { min: 80, max: 85, gender: "male" },
  "queen":           { min: 78, max: 84, gender: "female" },
  "main character":  { min: 71, max: 80, gender: null },
  "playboy":         { min: 69, max: 69, gender: "male" },
  "villain":         { min: 66, max: 77, gender: null },
  "side chick":      { min: 44, max: 55, gender: "female" },
  "nerd":            { min: 30, max: 43, gender: null },
  "npc":             { min: 21, max: 33, gender: null },
  "wannabe":         { min: 12, max: 29, gender: null },
  "simp":            { min: 9,  max: 22, gender: "male" },
};

function cleanHandle(raw) {
  return String(raw || "").trim().replace(/^@/, "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 15);
}

async function fetchPfp(handle) {
  const sources = [
    `https://i0.wp.com/unavatar.io/x/${handle}?w=400`,
    `https://i1.wp.com/unavatar.io/x/${handle}?w=400`,
    `https://i2.wp.com/unavatar.io/x/${handle}?w=400`,
    `https://unavatar.io/x/${handle}`,
  ];
  for (const url of sources) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 12000);
      const res = await fetch(url, {
        signal: ctrl.signal,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; PfpAuraRizz/1.0)" },
        redirect: "follow",
      });
      clearTimeout(t);
      if (!res.ok) continue;
      const type = res.headers.get("content-type") || "";
      if (!type.startsWith("image/")) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1000) continue; // placeholder / empty
      const mime = type.split(";")[0].trim();
      return { buf, mime: mime === "image/jpg" ? "image/jpeg" : mime, url };
    } catch { /* try next */ }
  }
  return null;
}

const PROMPT = (handle) => `You are judging an X (Twitter) profile picture for a fun aura/rizz website. Handle: @${handle}. Look at the actual image: expression, outfit, colours, background, pose, style (photo / anime / NFT / logo / meme).

Pick exactly ONE aura style from this list, with its rizz range:
- giga chad (91-99, boys only): strong jaw, confident, clean contrast
- final boss (81-90): dark, minimal, mysterious, no smile
- king (80-85, boys only): regal gold/purple/red, formal, confident
- queen (78-84, girls only): glam pink/gold/purple, confident, centred
- main character (71-80): bright blue/white/yellow, happy, open, centred
- playboy (69 exactly, boys only): smirk, head tilt, stylish red/purple/black
- villain (66-77): red/black, sharp, menacing
- side chick (44-55, girls only): pink/pastel, glam but casual
- nerd (30-43): muted grey/blue/brown, glasses/text/logo-ish, bookish
- npc (21-33): plain grey/white, logo, no face, generic
- wannabe (12-29): neon clash, messy, trying too hard
- simp (9-22, boys only): soft pastel pink/blue, sad/soft, looking away

Hard gender gates: girls NEVER get king/playboy/giga chad/simp. Boys NEVER get queen/side chick. If gender is unsure, pick a neutral style (final boss, main character, villain, nerd, npc, wannabe).
Do not default to main character for everyone. Use the full list honestly based on what you see.

Reply with ONLY valid JSON, no markdown:
{"gender":"male|female|unknown","style":"<one style exactly as listed>","rizz":<integer inside that style's range, playboy must be 69>,"roast":"<one funny lowercase line referencing something actually visible in this pfp>","receipts":["<short visible detail>","<short visible detail>","<short visible detail>"]}`;

async function askGemini(apiKey, model, handle, pfp) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: PROMPT(handle) },
          { inline_data: { mime_type: pfp.mime, data: pfp.buf.toString("base64") } },
        ],
      }],
      generationConfig: { temperature: 0.35, responseMimeType: "application/json" },
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.error?.message || `Gemini error ${res.status}`;
    throw new Error(msg);
  }
  const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
  const json = text.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
  return JSON.parse(json);
}

function enforce(verdict) {
  let gender = ["male", "female", "unknown"].includes(verdict.gender) ? verdict.gender : "unknown";
  let style = String(verdict.style || "").toLowerCase().trim();
  if (!STYLES[style]) style = "main character";
  const gate = STYLES[style].gender;
  if (gate && gender !== gate) {
    // Hard gate: remap to closest neutral/allowed style
    if (gender === "female" && (style === "king" || style === "giga chad")) style = "queen";
    else if (gender === "female" && style === "playboy") style = "side chick";
    else if (gender === "female" && style === "simp") style = "side chick";
    else if (gender === "male" && style === "queen") style = "king";
    else if (gender === "male" && style === "side chick") style = "simp";
    else style = "main character"; // unknown gender -> neutral
  }
  const { min, max } = STYLES[style];
  let rizz = parseInt(verdict.rizz, 10);
  if (!Number.isFinite(rizz)) rizz = Math.round((min + max) / 2);
  rizz = Math.max(min, Math.min(max, rizz));
  if (style === "playboy") rizz = 69;
  return {
    gender, style, rizz,
    roast: String(verdict.roast || "no words. the pfp speaks and it is not saying much.").slice(0, 240),
    receipts: Array.isArray(verdict.receipts) ? verdict.receipts.slice(0, 3).map(r => String(r).slice(0, 90)) : [],
  };
}

// Same handle should keep the same verdict while the server instance is warm,
// instead of re-rolling Gemini on every refresh (also saves free-tier quota).
const verdictCache = new Map();

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const handle = cleanHandle(body.handle);
    if (!handle) return NextResponse.json({ error: "Enter a valid X handle." }, { status: 400 });

    const cached = verdictCache.get(handle.toLowerCase());
    if (cached) return NextResponse.json(cached);

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "GEMINI_API_KEY is not set. Add it in Vercel → Settings → Environment Variables, then redeploy." }, { status: 500 });

    const pfp = await fetchPfp(handle);
    if (!pfp) return NextResponse.json({ error: `Couldn't load @${handle}'s pfp. Check the handle and try again.` }, { status: 404 });

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    let raw;
    try {
      raw = await askGemini(apiKey, model, handle, pfp);
    } catch (e) {
      // One fallback model attempt
      if (model !== "gemini-2.0-flash") raw = await askGemini(apiKey, "gemini-2.0-flash", handle, pfp);
      else throw e;
    }
    const verdict = enforce(raw);
    const payload = {
      handle,
      pfp: `data:${pfp.mime};base64,${pfp.buf.toString("base64")}`,
      ...verdict,
    };
    if (verdictCache.size > 500) verdictCache.clear();
    verdictCache.set(handle.toLowerCase(), payload);
    return NextResponse.json(payload);
  } catch (e) {
    return NextResponse.json({ error: e.message || "Something broke. Try again." }, { status: 500 });
  }
}
