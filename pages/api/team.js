// pages/api/team.js
// Proxies requests to BartTorvik to avoid CORS issues

export default async function handler(req, res) {
  const { team, year = 2025 } = req.query;

  if (!team) {
    return res.status(400).json({ error: "Missing team parameter" });
  }

  try {
    // Fetch team stats from BartTorvik
    const statsUrl = `https://barttorvik.com/getteam.php?team=${encodeURIComponent(team)}&year=${year}&csv=1`;
    const statsRes = await fetch(statsUrl, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; IllinoisMBBScout/1.0)" },
    });

    // Fetch team schedule/results
    const schedUrl = `https://barttorvik.com/schedule.php?team=${encodeURIComponent(team)}&year=${year}&csv=1`;
    const schedRes = await fetch(schedUrl, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; IllinoisMBBScout/1.0)" },
    });

    const statsText = statsRes.ok ? await statsRes.text() : "";
    const schedText = schedRes.ok ? await schedRes.text() : "";

    res.status(200).json({ stats: statsText, schedule: schedText });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch data from BartTorvik" });
  }
}
