"use client";
import { useState } from "react";

const LEGEND = [
  ["giga chad", "91–99", "#1e8a3c"],
  ["final boss", "81–90", "#6d28c9"],
  ["king", "80–85", "#b8860b"],
  ["queen", "78–84", "#d6336c"],
  ["main character", "71–80", "#1668c4"],
  ["playboy", "69", "#a5192d"],
  ["villain", "66–77", "#7b2d8b"],
  ["side chick", "44–55", "#e0457b"],
  ["nerd", "30–43", "#5f737d"],
  ["npc", "21–33", "#6b7280"],
  ["wannabe", "12–29", "#e06a00"],
  ["simp", "9–22", "#e0457b"],
];

const TRY = ["FarhanOnChain", "waleswoosh", "elonmusk"];

export default function Home() {
  const [handle, setHandle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  function tilt(e) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg) translateY(-2px)`;
  }
  function untilt(e) {
    e.currentTarget.style.transform = "";
  }

  async function runJudge(value) {
    const target = String(value || "").trim().replace(/^@/, "");
    if (!target || loading) return;
    setHandle(target);
    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);
    try {
      const res = await fetch("/api/judge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: target }),
      });
      const text = await res.text();
      let data = null;
      try {
        data = JSON.parse(text);
      } catch {
        // Vercel timeouts/crashes return plain text, not JSON.
        throw new Error("ai took too long, try again");
      }
      if (!res.ok) throw new Error(data?.error || "something broke, try again");
      setResult(data);
    } catch (err) {
      setError(
        err?.message === "ai took too long, try again"
          ? err.message
          : err?.message || "ai took too long, try again"
      );
    } finally {
      setLoading(false);
    }
  }

  function judge(e) {
    e.preventDefault();
    runJudge(handle);
  }

  async function copyRoast() {
    if (!result) return;
    const text = `@${result.handle} is ${result.style} — rizz ${result.rizz}/100. ${result.roast}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {}
  }

  function downloadCard() {
    if (!result) return;
    const c = document.createElement("canvas");
    c.width = 1080;
    c.height = 1350;
    const x = c.getContext("2d");
    x.fillStyle = "#e8d2af";
    x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = "#fff8ec";
    x.beginPath();
    x.roundRect(50, 50, 980, 1250, 44);
    x.fill();
    x.lineWidth = 7;
    x.strokeStyle = "#1a1a1c";
    x.stroke();
    const img = new Image();
    img.onload = () => {
      // dashed purple ring + circular pfp
      x.save();
      x.strokeStyle = "#9b7ed9";
      x.lineWidth = 9;
      x.setLineDash([22, 18]);
      x.beginPath();
      x.arc(540, 265, 168, 0, Math.PI * 2);
      x.stroke();
      x.restore();
      x.save();
      x.beginPath();
      x.arc(540, 265, 142, 0, Math.PI * 2);
      x.clip();
      x.drawImage(img, 398, 123, 284, 284);
      x.restore();
      x.lineWidth = 6;
      x.strokeStyle = "#1a1a1c";
      x.beginPath();
      x.arc(540, 265, 142, 0, Math.PI * 2);
      x.stroke();

      x.textAlign = "center";
      x.fillStyle = "#a5192d";
      x.font = "700 38px ui-monospace, monospace";
      x.fillText("@" + result.handle, 540, 505);
      x.fillStyle = "#8a7a5c";
      x.font = "700 30px system-ui";
      x.fillText("U R   A U R A   S T Y L E   I S", 540, 555);
      x.fillStyle = "#a5192d";
      x.font = "900 104px system-ui";
      x.shadowColor = "#1a1a1c";
      x.shadowOffsetX = 5;
      x.shadowOffsetY = 5;
      wrap(x, result.style, 540, 665, 920, 108);
      x.shadowOffsetX = 0;
      x.shadowOffsetY = 0;

      // rizz score box
      x.fillStyle = "#a5192d";
      x.beginPath();
      x.roundRect(290, 720, 500, 170, 30);
      x.fill();
      x.lineWidth = 6;
      x.strokeStyle = "#1a1a1c";
      x.stroke();
      x.fillStyle = "#ffffff";
      x.font = "800 32px system-ui";
      x.fillText("R I Z Z   S C O R E", 540, 775);
      x.font = "900 84px system-ui";
      x.fillText(`${result.rizz}/100`, 540, 862);

      x.fillStyle = "#1a1a1c";
      x.font = "700 42px system-ui";
      wrap(x, result.roast, 540, 985, 860, 56);

      x.fillStyle = "#a5192d";
      x.font = "800 38px system-ui";
      x.fillText("made by Farhan", 540, 1245);
      const a = document.createElement("a");
      a.download = `${result.handle}-aura-rizz.png`;
      a.href = c.toDataURL("image/png");
      a.click();
    };
    img.src = result.pfp;
  }

  function wrap(x, text, cx, y, maxW, lh) {
    const words = String(text).split(" ");
    let line = "";
    let yy = y;
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (x.measureText(test).width > maxW && line) {
        x.fillText(line, cx, yy);
        yy += lh;
        line = w;
      } else line = test;
    }
    if (line) x.fillText(line, cx, yy);
  }

  return (
    <main>
      <div className="bg-shapes" aria-hidden="true">
        <span className="shape s1" />
        <span className="shape s2" />
        <span className="shape s3" />
        <span className="shape s4" />
      </div>
      <h1>
        your pfp has <span className="red">aura</span>
        <br />
        or not?
      </h1>
      <p className="sub">drop your x handle to know your rizz score.</p>

      <section className="panel tilt" onPointerMove={tilt} onPointerLeave={untilt}>
        <div className="panel-label">drop the handle</div>
        <form onSubmit={judge}>
          <div className="input-wrap">
            <span className="at">@</span>
            <input
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="FarhanOnChain"
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck="false"
              required
            />
          </div>
          <button className="judge-btn" disabled={loading}>
            {loading ? "reading the aura..." : "judge my pfp →"}
          </button>
        </form>
        <div className="try-row">
          <span>no handle handy?</span>
          {TRY.map((h) => (
            <button
              key={h}
              type="button"
              className="chip"
              disabled={loading}
              onClick={() => runJudge(h)}
            >
              try @{h}
            </button>
          ))}
        </div>
      </section>

      {loading && (
        <section className="panel loading-card" aria-live="polite">
          <div className="eye-ring">
            <svg viewBox="0 0 64 40" width="46" height="29" aria-hidden="true">
              <path
                d="M2 20 C14 4, 50 4, 62 20 C50 36, 14 36, 2 20 Z"
                fill="none"
                stroke="#1a1a1c"
                strokeWidth="3.5"
              />
              <circle cx="32" cy="20" r="9" fill="none" stroke="#1a1a1c" strokeWidth="3.5" />
              <circle cx="32" cy="20" r="3.5" fill="#1a1a1c" />
            </svg>
          </div>
          <div className="loading-text">reading the aura...</div>
        </section>
      )}

      {error && !loading && <div className="error">{error}</div>}

      {result && !loading && (
        <section className="panel verdict tilt" onPointerMove={tilt} onPointerLeave={untilt}>
          <div className="pfp-wrap">
            <img src={result.pfp} alt={`@${result.handle} pfp`} />
          </div>
          <div className="handle">@{result.handle}</div>
          <div className="style-label">UR AURA STYLE IS</div>
          <div className="style">{result.style}</div>
          <div className="rizz-box">
            <div className="rizz-label">RIZZ SCORE</div>
            <div className="rizz-score">
              {result.rizz}
              <span>/100</span>
            </div>
          </div>
          <p className="roast">{result.roast}</p>
          <div className="actions">
            <button className="download-btn" onClick={downloadCard}>
              download card ↓
            </button>
            <button className="copy-btn" onClick={copyRoast}>
              {copied ? "copied!" : "copy the roast"}
            </button>
          </div>
        </section>
      )}

      <h2>the 12 aura styles</h2>
      <div className="legend">
        {LEGEND.map(([style, range, colour]) => (
          <div key={style} className="legend-pill">
            <span style={{ color: colour }}>{style}</span>
            <span className="range">{range}</span>
          </div>
        ))}
      </div>

      <footer>
        <span className="made-by">made by Farhan</span>
        <div className="footer-links">
          <a
            href="https://x.com/FarhanOnChain"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Farhan on X"
            title="Farhan on X"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path
                fill="currentColor"
                d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z"
              />
            </svg>
          </a>
          <a
            href="https://farhanonchain.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Farhan's portfolio website"
            title="Farhan's portfolio website"
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </a>
        </div>
      </footer>
    </main>
  );
}
