// pages/api/teams.js
// Returns list of all D1 teams for the search autocomplete

export default async function handler(req, res) {
  const { year = 2025 } = req.query;

  try {
    const url = `https://barttorvik.com/trank.php?year=${year}&csv=1`;
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; IllinoisMBBScout/1.0)" },
    });

    if (!response.ok) throw new Error("BartTorvik fetch failed");

    const text = await response.text();
    const lines = text.trim().split("\n");
    // First line is header, extract team name column (index 0 typically)
    const teams = lines
      .slice(1)
      .map((line) => {
        const cols = line.split(",");
        return cols[0]?.replace(/"/g, "").trim();
      })
      .filter(Boolean)
      .sort();

    res.status(200).json({ teams });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch teams" });
  }
}
