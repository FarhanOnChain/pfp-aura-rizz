"use client";
import { useState } from "react";

const LEGEND = [
  ["giga chad","91-99"],["final boss","81-90"],["king","80-85"],["queen","78-84"],
  ["main character","71-80"],["playboy","69"],["villain","66-77"],["side chick","44-55"],
  ["nerd","30-43"],["npc","21-33"],["wannabe","12-29"],["simp","9-22"],
];

export default function Home() {
  const [handle, setHandle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  async function judge(e) {
    e.preventDefault();
    setLoading(true); setError(""); setResult(null); setCopied(false);
    try {
      const res = await fetch("/api/judge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something broke.");
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  }

  async function copyRoast() {
    if (!result) return;
    const text = `@${result.handle} is ${result.style} — rizz ${result.rizz}/100. ${result.roast}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); } catch {}
  }

  function downloadCard() {
    if (!result) return;
    const c = document.createElement("canvas");
    c.width = 1080; c.height = 1350;
    const x = c.getContext("2d");
    x.fillStyle = "#e8d2af"; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = "#fff8ec";
    x.beginPath(); x.roundRect(60, 60, 960, 1230, 40); x.fill();
    x.lineWidth = 8; x.strokeStyle = "#1a1a1c"; x.stroke();
    const img = new Image();
    img.onload = () => {
      x.save();
      x.beginPath(); x.roundRect(340, 110, 400, 400, 36); x.clip();
      x.drawImage(img, 340, 110, 400, 400);
      x.restore();
      x.textAlign = "center"; x.fillStyle = "#1a1a1c";
      x.font = "700 40px system-ui"; x.fillText("@" + result.handle, 540, 580);
      x.fillStyle = "#a5192d"; x.font = "900 92px system-ui";
      wrap(x, result.style.toUpperCase(), 540, 690, 900, 96);
      x.fillStyle = "#1a1a1c"; x.font = "900 64px system-ui";
      x.fillText(`rizz ${result.rizz}/100`, 540, 920);
      x.font = "400 42px system-ui";
      wrap(x, result.roast, 540, 1010, 860, 54);
      x.fillStyle = "#a5192d"; x.font = "800 36px system-ui";
      x.fillText("FarhanOnChain", 540, 1240);
      const a = document.createElement("a");
      a.download = `${result.handle}-aura-rizz.png`;
      a.href = c.toDataURL("image/png");
      a.click();
    };
    img.src = result.pfp;
  }

  function wrap(x, text, cx, y, maxW, lh) {
    const words = String(text).split(" ");
    let line = "", yy = y;
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (x.measureText(test).width > maxW && line) { x.fillText(line, cx, yy); yy += lh; line = w; }
      else line = test;
    }
    if (line) x.fillText(line, cx, yy);
  }

  return (
    <main>
      <h1>what your pfp says about your <span className="red">aura + rizz</span></h1>
      <p className="sub">drop your x handle. ai actually looks at your pfp and judges you. no mercy.</p>
      <form onSubmit={judge}>
        <input value={handle} onChange={e => setHandle(e.target.value)} placeholder="@yourhandle" autoCapitalize="off" autoCorrect="off" required />
        <button disabled={loading}>{loading ? "judging…" : "judge me"}</button>
      </form>
      {loading && <p className="sub" style={{marginTop:16}}>fetching pfp… ai is looking at it… writing your roast…</p>}
      {error && <div className="error">{error}</div>}
      {result && (
        <div className="card">
          <img src={result.pfp} alt={`@${result.handle} pfp`} />
          <div className="handle">@{result.handle}</div>
          <div className="style">{result.style}</div>
          <div className="rizz">rizz {result.rizz}/100</div>
          <p className="roast">{result.roast}</p>
          {result.receipts?.length > 0 && (
            <ul className="receipts">{result.receipts.map((r, i) => <li key={i}>{r}</li>)}</ul>
          )}
          <div className="actions">
            <button onClick={downloadCard}>download card</button>
            <button onClick={copyRoast}>{copied ? "copied!" : "copy roast"}</button>
          </div>
        </div>
      )}
      <div className="legend">
        <strong>the 12 aura styles:</strong><br/>
        {LEGEND.map(([s, r]) => `${s} (${r})`).join(" · ")}
      </div>
      <footer>FarhanOnChain</footer>
    </main>
  );
}
