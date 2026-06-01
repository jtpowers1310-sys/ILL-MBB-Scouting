// pages/api/trank.js
// Full T-Rank table from BartTorvik for a given year

export default async function handler(req, res) {
  const { year = 2025 } = req.query;

  try {
    const url = `https://barttorvik.com/trank.php?year=${year}&csv=1`;
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; IllinoisMBBScout/1.0)" },
    });

    if (!response.ok) throw new Error("BartTorvik fetch failed");

    const text = await response.text();
    res.setHeader("Content-Type", "text/plain");
    res.status(200).send(text);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch T-Rank data" });
  }
}
