import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";

const DEFAULT_PLAYERS = [
  { name: "Kofi Cockburn", num: "21", min: "17", pts: "10", reb: "6", ast: "1", fg: "4/8", to: "2", pm: "+4" },
  { name: "Ty Rodgers", num: "3", min: "17", pts: "8", reb: "3", ast: "4", fg: "3/7", to: "3", pm: "-2" },
  { name: "Dra Gibbs-Lawhorn", num: "4", min: "16", pts: "4", reb: "1", ast: "2", fg: "2/6", to: "1", pm: "-6" },
  { name: "Will Riley", num: "0", min: "15", pts: "6", reb: "2", ast: "1", fg: "2/5", to: "1", pm: "+2" },
  { name: "Marcus Domask", num: "1", min: "14", pts: "4", reb: "1", ast: "2", fg: "2/6", to: "1", pm: "-4" },
];

function buildPrompt(stats) {
  const fgPct = stats.fga > 0 ? (stats.fgm / stats.fga * 100).toFixed(1) : 0;
  const tpPct = stats.tpa > 0 ? (stats.tpm / stats.tpa * 100).toFixed(1) : 0;
  const ftPct = stats.fta > 0 ? (stats.ftm / stats.fta * 100).toFixed(1) : 0;
  const oFgPct = stats.oFga > 0 ? (stats.oFgm / stats.oFga * 100).toFixed(1) : 0;
  const diff = parseInt(stats.illScore) - parseInt(stats.oppScore);
  const playerSummary = stats.players.map(p =>
    `${p.name} (#${p.num}): ${p.min} min, ${p.pts} pts, ${p.reb} reb, ${p.ast} ast, FG ${p.fg}, ${p.to} TO, ${p.pm} +/-`
  ).join("\n");

  return `You are the analytics assistant for the University of Illinois Men's Basketball coaching staff. It is halftime. Provide a calm, solution-focused halftime analysis designed to be shared with both coaches AND players together in the locker room.

HALFTIME SCORE: Illinois ${stats.illScore}, ${stats.oppName} ${stats.oppScore} (Illinois is ${diff >= 0 ? "up" : "down"} ${Math.abs(diff)})

ILLINOIS FIRST HALF STATS:
- FG: ${stats.fgm}/${stats.fga} (${fgPct}%)
- 3PT: ${stats.tpm}/${stats.tpa} (${tpPct}%)
- FT: ${stats.ftm}/${stats.fta} (${ftPct}%)
- Turnovers: ${stats.tov}
- Offensive Rebounds: ${stats.orb}
- Defensive Rebounds: ${stats.drb}
- Assists: ${stats.ast}
- Team Fouls: ${stats.pf}

OPPONENT (${stats.oppName}) FIRST HALF:
- FG: ${stats.oFgm}/${stats.oFga} (${oFgPct}%)
- 3PT: ${stats.oTpm}/${stats.oTpa}
- Turnovers: ${stats.oTov}
- Offensive Rebounds: ${stats.oOrb}
- Points in Paint: ${stats.oPip}
- Fast Break Points: ${stats.oFb}

PLAYER STATS:
${playerSummary}

Respond ONLY in this exact JSON format with no extra text:
{
  "situation": "one sentence reading of the game situation, calm and factual",
  "mindset": "one powerful motivational sentence for the locker room, not cliche",
  "hotPlayers": [{"name": "player name", "reason": "why they are hot/positive impact", "exploit": "how to get them more involved in 2nd half"}],
  "coldPlayers": [{"name": "player name", "issue": "specific statistical problem", "fix": "one concrete tactical fix"}],
  "adjustments": [
    {"title": "adjustment title", "detail": "2-3 sentences of specific, actionable instruction"},
    {"title": "adjustment title", "detail": "2-3 sentences"},
    {"title": "adjustment title", "detail": "2-3 sentences"},
    {"title": "adjustment title", "detail": "2-3 sentences"}
  ],
  "winPath": "2-3 sentences describing the specific path to winning the second half based on this data"
}`;
}

export default function Halftime() {
  const [tab, setTab] = useState("manual");
  const [illScore, setIllScore] = useState("32");
  const [oppScore, setOppScore] = useState("38");
  const [oppName, setOppName] = useState("Purdue");
  const [stats, setStats] = useState({
    fgm: "12", fga: "30", tpm: "3", tpa: "12", ftm: "5", fta: "8",
    tov: "8", orb: "4", drb: "11", ast: "6", pf: "9",
    oFgm: "15", oFga: "28", oTpm: "4", oTpa: "10",
    oTov: "5", oOrb: "6", oPip: "14", oFb: "6",
  });
  const [players, setPlayers] = useState(DEFAULT_PLAYERS);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedB64, setUploadedB64] = useState(null);
  const [uploadedMime, setUploadedMime] = useState(null);

  const diff = parseInt(illScore || 0) - parseInt(oppScore || 0);

  function updateStat(key, val) {
    setStats(s => ({ ...s, [key]: val }));
  }

  function updatePlayer(i, key, val) {
    setPlayers(prev => prev.map((p, idx) => idx === i ? { ...p, [key]: val } : p));
  }

  function addPlayer() {
    setPlayers(prev => [...prev, { name: "", num: "", min: "", pts: "", reb: "", ast: "", fg: "", to: "", pm: "" }]);
  }

  function removePlayer(i) {
    setPlayers(prev => prev.filter((_, idx) => idx !== i));
  }

  function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploadedFile(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setUploadedB64(dataUrl.split(",")[1]);
      setUploadedMime(file.type);
    };
    reader.readAsDataURL(file);
  }

  async function runManualAnalysis() {
    setLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const prompt = buildPrompt({
        illScore, oppScore, oppName,
        fgm: parseFloat(stats.fgm), fga: parseFloat(stats.fga),
        tpm: parseFloat(stats.tpm), tpa: parseFloat(stats.tpa),
        ftm: parseFloat(stats.ftm), fta: parseFloat(stats.fta),
        tov: stats.tov, orb: stats.orb, drb: stats.drb, ast: stats.ast, pf: stats.pf,
        oFgm: parseFloat(stats.oFgm), oFga: parseFloat(stats.oFga),
        oTpm: stats.oTpm, oTpa: stats.oTpa,
        oTov: stats.oTov, oOrb: stats.oOrb, oPip: stats.oPip, oFb: stats.oFb,
        players,
      });
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const result = await resp.json();
      const raw = result.content?.[0]?.text || "";
      const clean = raw.replace(/```json|```/g, "").trim();
      setAnalysis(JSON.parse(clean));
    } catch (e) {
      setError("Analysis failed. Please check your stats and try again.");
    }
    setLoading(false);
  }

  async function runUploadAnalysis() {
    if (!uploadedB64) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1200,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: uploadedMime, data: uploadedB64 } },
              { type: "text", text: `You are the analytics assistant for the Illinois Men's Basketball coaching staff. This is a halftime stat sheet. Illinois has ${illScore} points, ${oppName} has ${oppScore} points. Extract all stats and provide a halftime analysis. Respond ONLY in this JSON format:
{
  "situation": "one sentence reading of the game situation, calm and factual",
  "mindset": "one powerful motivational sentence for the locker room",
  "hotPlayers": [{"name": "player name", "reason": "why they are hot", "exploit": "how to use them more in 2nd half"}],
  "coldPlayers": [{"name": "player name", "issue": "specific problem", "fix": "one concrete fix"}],
  "adjustments": [
    {"title": "adjustment title", "detail": "2-3 sentences of specific actionable instruction"},
    {"title": "adjustment title", "detail": "2-3 sentences"},
    {"title": "adjustment title", "detail": "2-3 sentences"},
    {"title": "adjustment title", "detail": "2-3 sentences"}
  ],
  "winPath": "2-3 sentences on how to win the second half"
}` }
            ]
          }],
        }),
      });
      const result = await resp.json();
      const raw = result.content?.[0]?.text || "";
      const clean = raw.replace(/```json|```/g, "").trim();
      setAnalysis(JSON.parse(clean));
    } catch (e) {
      setError("Could not read stat sheet. Try a clearer image or use manual entry.");
    }
    setLoading(false);
  }

  const statInput = (key) => (
    <input
      className="stat-input"
      value={stats[key]}
      onChange={e => updateStat(key, e.target.value)}
      type="number" min="0"
    />
  );

  return (
    <>
      <Head>
        <title>Illinois MBB | Halftime Engine</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </Head>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --orange: #FF552E; --blue: #13294B; --yellow: #E8FF47;
          --surface: #0d1821; --card: #111d2b; --border: #1e3050;
          --text: #e8edf2; --muted: #6a8099; --green: #4ade80; --red: #f87171;
        }
        body { font-family: 'DM Sans', sans-serif; background: var(--surface); color: var(--text); min-height: 100vh; }

        .header { background: var(--blue); border-bottom: 3px solid var(--orange); padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; }
        .header-left { display: flex; align-items: center; gap: 14px; }
        .illini-i { font-family: 'Bebas Neue', sans-serif; font-size: 2rem; color: var(--orange); background: var(--yellow); width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border-radius: 4px; }
        .header-title { font-family: 'Bebas Neue', sans-serif; font-size: 1.3rem; letter-spacing: 2px; color: white; }
        .header-sub { font-size: 0.65rem; color: var(--muted); letter-spacing: 3px; text-transform: uppercase; margin-top: 1px; }
        .nav-link { font-size: 0.75rem; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); text-decoration: none; border: 1px solid var(--border); padding: 6px 14px; border-radius: 6px; transition: all 0.15s; }
        .nav-link:hover { color: var(--yellow); border-color: var(--yellow); }

        .score-bar { background: #0a1520; border-bottom: 1px solid var(--border); padding: 12px 24px; display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
        .score-label { font-size: 0.62rem; letter-spacing: 3px; text-transform: uppercase; color: var(--muted); margin-bottom: 4px; }
        .score-input { width: 64px; background: var(--card); border: 1px solid var(--border); color: var(--text); padding: 6px 10px; border-radius: 6px; font-family: 'Bebas Neue', sans-serif; font-size: 1.4rem; text-align: center; outline: none; }
        .score-input:focus { border-color: var(--orange); }
        .score-vs { font-family: 'Bebas Neue', sans-serif; font-size: 1.1rem; color: var(--muted); }
        .score-team { font-size: 0.72rem; font-weight: 600; color: var(--text); text-transform: uppercase; letter-spacing: 1px; }
        .opp-input { background: var(--card); border: 1px solid var(--border); color: var(--text); padding: 6px 10px; border-radius: 6px; font-size: 0.85rem; outline: none; width: 140px; font-family: 'DM Sans', sans-serif; }
        .opp-input:focus { border-color: var(--orange); }

        .main { max-width: 860px; margin: 0 auto; padding: 20px 20px 60px; }
        .section-label { font-size: 0.62rem; letter-spacing: 4px; text-transform: uppercase; color: var(--orange); margin-bottom: 10px; }

        .tabs { display: flex; gap: 4px; margin-bottom: 18px; }
        .tab { padding: 8px 16px; border-radius: 6px; border: 1px solid var(--border); background: none; color: var(--muted); font-family: 'DM Sans', sans-serif; font-size: 0.8rem; cursor: pointer; letter-spacing: 1px; text-transform: uppercase; transition: all 0.15s; }
        .tab.active { background: var(--orange); border-color: var(--orange); color: white; font-weight: 600; }
        .tab:hover:not(.active) { border-color: var(--orange); color: var(--text); }

        .card { background: var(--card); border: 1px solid var(--border); border-radius: 10px; padding: 18px; margin-bottom: 14px; }
        .card-title { font-family: 'Bebas Neue', sans-serif; font-size: 1rem; letter-spacing: 2px; color: var(--orange); margin-bottom: 14px; display: flex; align-items: center; gap: 8px; }
        .card-title::after { content: ''; flex: 1; height: 1px; background: var(--border); }

        .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .grid3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
        @media (max-width: 560px) { .grid2 { grid-template-columns: 1fr; } .grid3 { grid-template-columns: 1fr 1fr; } }

        .stat-group { background: var(--surface); border-radius: 8px; padding: 12px; border: 1px solid var(--border); }
        .stat-group-title { font-size: 0.6rem; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
        .stat-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
        .stat-row:last-child { margin-bottom: 0; }
        .stat-name { font-size: 0.8rem; color: var(--muted); }
        .stat-val { display: flex; align-items: center; gap: 5px; }
        .stat-input { width: 52px; background: var(--card); border: 1px solid var(--border); color: var(--text); padding: 4px 6px; border-radius: 5px; font-size: 0.85rem; text-align: center; outline: none; font-family: 'DM Sans', sans-serif; }
        .stat-input:focus { border-color: var(--orange); }
        .stat-unit { font-size: 0.72rem; color: var(--muted); }

        .player-wrap { overflow-x: auto; }
        .player-table { width: 100%; border-collapse: collapse; min-width: 560px; }
        .player-table th { font-size: 0.6rem; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); padding: 6px 8px; text-align: center; border-bottom: 1px solid var(--border); }
        .player-table th:first-child { text-align: left; }
        .player-table td { padding: 6px 6px; text-align: center; border-bottom: 1px solid #0d1821; }
        .player-table td:first-child { text-align: left; }
        .player-table tr:last-child td { border-bottom: none; }
        .p-input { background: var(--surface); border: 1px solid var(--border); color: var(--text); padding: 4px 5px; border-radius: 4px; font-size: 0.8rem; text-align: center; outline: none; width: 40px; font-family: 'DM Sans', sans-serif; }
        .p-input:focus { border-color: var(--orange); }
        .p-name { width: 120px; text-align: left !important; }
        .remove-btn { background: none; border: none; color: var(--muted); cursor: pointer; font-size: 0.9rem; padding: 2px 6px; border-radius: 3px; }
        .remove-btn:hover { color: var(--red); }
        .add-player-btn { background: none; border: 1px dashed var(--border); color: var(--muted); padding: 6px 14px; border-radius: 5px; cursor: pointer; font-size: 0.75rem; letter-spacing: 1px; text-transform: uppercase; font-family: 'DM Sans', sans-serif; margin-top: 10px; transition: all 0.15s; }
        .add-player-btn:hover { border-color: var(--orange); color: var(--orange); }

        .btn-primary { background: var(--orange); color: white; border: none; padding: 14px 28px; border-radius: 8px; font-family: 'Bebas Neue', sans-serif; font-size: 1.1rem; letter-spacing: 2px; cursor: pointer; width: 100%; margin-top: 4px; transition: opacity 0.15s; }
        .btn-primary:hover { opacity: 0.88; }
        .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }

        .upload-zone { border: 2px dashed var(--border); border-radius: 10px; padding: 32px; text-align: center; cursor: pointer; transition: border-color 0.15s; margin-bottom: 14px; }
        .upload-zone:hover { border-color: var(--orange); }
        .upload-zone-text { font-size: 0.85rem; color: var(--muted); }
        .upload-zone-text strong { color: var(--text); display: block; margin-bottom: 4px; }

        .loading { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 40px; }
        .dots { display: flex; gap: 8px; }
        .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--orange); animation: pulse 1.2s infinite; }
        .dot:nth-child(2) { animation-delay: 0.2s; }
        .dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes pulse { 0%,100%{opacity:0.3;transform:scale(0.8);}50%{opacity:1;transform:scale(1.1);} }
        .loading-text { font-size: 0.75rem; letter-spacing: 3px; text-transform: uppercase; color: var(--muted); }

        .score-diff { font-family: 'Bebas Neue', sans-serif; font-size: 3.5rem; text-align: center; line-height: 1; }
        .winning { color: var(--green); }
        .losing { color: var(--red); }
        .tied { color: var(--yellow); }

        .hot-row { display: flex; align-items: flex-start; gap: 12px; padding: 12px; background: var(--surface); border-radius: 8px; border: 1px solid var(--border); margin-bottom: 8px; }
        .hot-badge { background: var(--yellow); color: #0d1821; font-size: 0.58rem; font-weight: 700; padding: 2px 7px; border-radius: 3px; letter-spacing: 1px; text-transform: uppercase; display: inline-block; margin-top: 3px; }
        .cold-badge { background: #1e3050; color: var(--muted); font-size: 0.58rem; font-weight: 700; padding: 2px 7px; border-radius: 3px; letter-spacing: 1px; text-transform: uppercase; display: inline-block; margin-top: 3px; }
        .cold-row { border-left: 3px solid var(--red) !important; }

        .adj-card { background: var(--surface); border: 1px solid var(--border); border-left: 3px solid var(--orange); border-radius: 8px; padding: 14px 16px; margin-bottom: 10px; }
        .adj-title { font-size: 0.68rem; letter-spacing: 2px; text-transform: uppercase; color: var(--orange); margin-bottom: 6px; font-weight: 600; }
        .adj-detail { font-size: 0.88rem; line-height: 1.65; color: var(--text); }

        .error-msg { background: #1a0a0a; border: 1px solid #3d1414; color: var(--red); padding: 12px 16px; border-radius: 8px; font-size: 0.85rem; }
        .footer { text-align: center; padding: 20px; color: var(--muted); font-size: 0.7rem; letter-spacing: 2px; text-transform: uppercase; border-top: 1px solid var(--border); }
      `}</style>

      <header className="header">
        <div className="header-left">
          <div className="illini-i">I</div>
          <div>
            <div className="header-title">Halftime Engine</div>
            <div className="header-sub">In-Game Adjustment Intelligence</div>
          </div>
        </div>
        <Link href="/" className="nav-link">← Scouting</Link>
      </header>

      <div className="score-bar">
        <div>
          <div className="score-label">Halftime Score</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
            <div style={{ textAlign: "center" }}>
              <div className="score-team">Illinois</div>
              <input className="score-input" type="number" value={illScore} onChange={e => setIllScore(e.target.value)} min="0" max="99" />
            </div>
            <div className="score-vs">—</div>
            <div style={{ textAlign: "center" }}>
              <div className="score-team">{oppName || "Opponent"}</div>
              <input className="score-input" type="number" value={oppScore} onChange={e => setOppScore(e.target.value)} min="0" max="99" />
            </div>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: "0.72rem", color: "var(--muted)" }}>vs.</div>
          <input className="opp-input" type="text" placeholder="Opponent name..." value={oppName} onChange={e => setOppName(e.target.value)} />
        </div>
      </div>

      <div className="main">
        <div className="section-label">Enter First Half Stats</div>

        <div className="tabs">
          <button className={`tab${tab === "manual" ? " active" : ""}`} onClick={() => setTab("manual")}>Manual Entry</button>
          <button className={`tab${tab === "upload" ? " active" : ""}`} onClick={() => setTab("upload")}>Photo Upload</button>
        </div>

        {tab === "manual" && (
          <>
            <div className="grid2">
              <div className="card">
                <div className="card-title">Illinois Shooting</div>
                <div className="stat-row"><span className="stat-name">FG Made / Att</span><div className="stat-val">{statInput("fgm")}<span className="stat-unit">/</span>{statInput("fga")}</div></div>
                <div className="stat-row"><span className="stat-name">3PT Made / Att</span><div className="stat-val">{statInput("tpm")}<span className="stat-unit">/</span>{statInput("tpa")}</div></div>
                <div className="stat-row"><span className="stat-name">FT Made / Att</span><div className="stat-val">{statInput("ftm")}<span className="stat-unit">/</span>{statInput("fta")}</div></div>
              </div>
              <div className="card">
                <div className="card-title">Illinois Possession</div>
                <div className="stat-row"><span className="stat-name">Turnovers</span><div className="stat-val">{statInput("tov")}</div></div>
                <div className="stat-row"><span className="stat-name">Off Rebounds</span><div className="stat-val">{statInput("orb")}</div></div>
                <div className="stat-row"><span className="stat-name">Def Rebounds</span><div className="stat-val">{statInput("drb")}</div></div>
                <div className="stat-row"><span className="stat-name">Assists</span><div className="stat-val">{statInput("ast")}</div></div>
                <div className="stat-row"><span className="stat-name">Team Fouls</span><div className="stat-val">{statInput("pf")}</div></div>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Opponent — {oppName || "Opponent"}</div>
              <div className="grid3">
                <div className="stat-group">
                  <div className="stat-group-title">Shooting</div>
                  <div className="stat-row"><span className="stat-name">FG</span><div className="stat-val">{statInput("oFgm")}<span className="stat-unit">/</span>{statInput("oFga")}</div></div>
                  <div className="stat-row"><span className="stat-name">3PT</span><div className="stat-val">{statInput("oTpm")}<span className="stat-unit">/</span>{statInput("oTpa")}</div></div>
                </div>
                <div className="stat-group">
                  <div className="stat-group-title">Possession</div>
                  <div className="stat-row"><span className="stat-name">Turnovers</span><div className="stat-val">{statInput("oTov")}</div></div>
                  <div className="stat-row"><span className="stat-name">Off Reb</span><div className="stat-val">{statInput("oOrb")}</div></div>
                </div>
                <div className="stat-group">
                  <div className="stat-group-title">Pressure</div>
                  <div className="stat-row"><span className="stat-name">Paint Pts</span><div className="stat-val">{statInput("oPip")}</div></div>
                  <div className="stat-row"><span className="stat-name">Fast Break</span><div className="stat-val">{statInput("oFb")}</div></div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Player Stats</div>
              <div className="player-wrap">
                <table className="player-table">
                  <thead>
                    <tr>
                      <th>Player</th><th>#</th><th>Min</th><th>Pts</th><th>Reb</th><th>Ast</th><th>FG</th><th>TO</th><th>+/-</th><th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {players.map((p, i) => (
                      <tr key={i}>
                        <td><input className="p-input p-name" type="text" value={p.name} onChange={e => updatePlayer(i, "name", e.target.value)} placeholder="Name" style={{ width: 120, textAlign: "left" }} /></td>
                        <td><input className="p-input" type="text" value={p.num} onChange={e => updatePlayer(i, "num", e.target.value)} /></td>
                        <td><input className="p-input" type="text" value={p.min} onChange={e => updatePlayer(i, "min", e.target.value)} /></td>
                        <td><input className="p-input" type="text" value={p.pts} onChange={e => updatePlayer(i, "pts", e.target.value)} /></td>
                        <td><input className="p-input" type="text" value={p.reb} onChange={e => updatePlayer(i, "reb", e.target.value)} /></td>
                        <td><input className="p-input" type="text" value={p.ast} onChange={e => updatePlayer(i, "ast", e.target.value)} /></td>
                        <td><input className="p-input" type="text" value={p.fg} onChange={e => updatePlayer(i, "fg", e.target.value)} /></td>
                        <td><input className="p-input" type="text" value={p.to} onChange={e => updatePlayer(i, "to", e.target.value)} /></td>
                        <td><input className="p-input" type="text" value={p.pm} onChange={e => updatePlayer(i, "pm", e.target.value)} /></td>
                        <td><button className="remove-btn" onClick={() => removePlayer(i)}>✕</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button className="add-player-btn" onClick={addPlayer}>+ Add Player</button>
            </div>

            <button className="btn-primary" onClick={runManualAnalysis} disabled={loading}>
              {loading ? "Analyzing..." : "Run Halftime Analysis"}
            </button>
          </>
        )}

        {tab === "upload" && (
          <>
            <label className="upload-zone" style={{ display: "block" }}>
              <div style={{ fontSize: "2rem", marginBottom: 10 }}>📋</div>
              <div className="upload-zone-text">
                <strong>{uploadedFile || "Upload stat sheet photo"}</strong>
                PNG, JPG, or PDF · Click to browse
              </div>
              <input type="file" accept="image/*,.pdf" style={{ display: "none" }} onChange={handleFileUpload} />
            </label>
            {uploadedFile && (
              <div style={{ color: "var(--green)", fontSize: "0.82rem", textAlign: "center", marginBottom: 12 }}>
                ✓ {uploadedFile} ready for analysis
              </div>
            )}
            <button className="btn-primary" onClick={runUploadAnalysis} disabled={loading || !uploadedB64}>
              {loading ? "Reading stat sheet..." : "Analyze Uploaded Stats"}
            </button>
          </>
        )}

        {loading && (
          <div className="loading" style={{ marginTop: 24 }}>
            <div className="dots"><div className="dot" /><div className="dot" /><div className="dot" /></div>
            <div className="loading-text">Running halftime analysis...</div>
          </div>
        )}

        {error && <div className="error-msg" style={{ marginTop: 16 }}>{error}</div>}

        {analysis && !loading && (
          <div style={{ marginTop: 24 }}>
            <div className="card" style={{ textAlign: "center" }}>
              <div className={`score-diff ${diff > 0 ? "winning" : diff < 0 ? "losing" : "tied"}`}>
                {diff > 0 ? `+${diff} Illinois` : diff < 0 ? `${diff}` : "Tied"}
              </div>
              <div style={{ fontSize: "0.7rem", letterSpacing: "3px", textTransform: "uppercase", color: "var(--muted)", marginTop: 4 }}>
                Illinois {illScore} — {oppName} {oppScore}
              </div>
              <div style={{ marginTop: 16, padding: "12px 16px", background: "var(--surface)", borderRadius: 8, borderLeft: "3px solid var(--orange)", textAlign: "left" }}>
                <div style={{ fontSize: "0.6rem", letterSpacing: "3px", textTransform: "uppercase", color: "var(--orange)", marginBottom: 6 }}>Reading the Game</div>
                <div style={{ fontSize: "0.9rem", lineHeight: 1.65 }}>{analysis.situation}</div>
              </div>
              <div style={{ marginTop: 10, padding: "14px 16px", background: "var(--blue)", borderRadius: 8 }}>
                <div style={{ fontSize: "1rem", fontWeight: 600, color: "var(--yellow)" }}>"{analysis.mindset}"</div>
              </div>
            </div>

            {analysis.hotPlayers?.length > 0 && (
              <div className="card">
                <div className="card-title">Hot Players — Exploit in 2nd Half</div>
                {analysis.hotPlayers.map((p, i) => (
                  <div key={i} className="hot-row">
                    <div style={{ minWidth: 120 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>{p.name}</div>
                      <span className="hot-badge">HOT</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "0.82rem", marginBottom: 4 }}>{p.reason}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--yellow)" }}>▶ {p.exploit}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {analysis.coldPlayers?.length > 0 && (
              <div className="card">
                <div className="card-title">Needs Correction</div>
                {analysis.coldPlayers.map((p, i) => (
                  <div key={i} className={`hot-row cold-row`}>
                    <div style={{ minWidth: 120 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>{p.name}</div>
                      <span className="cold-badge">Adjust</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "0.82rem", marginBottom: 4 }}>{p.issue}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--red)" }}>→ {p.fix}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="card">
              <div className="card-title">Second Half Adjustments</div>
              {(analysis.adjustments || []).map((a, i) => (
                <div key={i} className="adj-card">
                  <div className="adj-title">{a.title}</div>
                  <div className="adj-detail">{a.detail}</div>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="card-title">Path to the Win</div>
              <div style={{ fontSize: "0.92rem", lineHeight: 1.7 }}>{analysis.winPath}</div>
            </div>
          </div>
        )}
      </div>

      <footer className="footer">
        Illinois MBB Halftime Engine · Built by Jonah Powers · {new Date().getFullYear()}
      </footer>
    </>
  );
}
