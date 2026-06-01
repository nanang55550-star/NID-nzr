import { Router } from "express";

const marketRouter = Router();

const YAHOO_BASE = "https://query1.finance.yahoo.com/v8/finance/chart";

marketRouter.get("/market/quote", async (req, res) => {
  const symbol = req.query["symbol"] as string | undefined;

  if (!symbol) {
    res.status(400).json({ error: "symbol query param is required" });
    return;
  }

  try {
    const url = `${YAHOO_BASE}/${encodeURIComponent(symbol)}?interval=1d&range=1d`;
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      req.log.warn({ symbol, status: response.status }, "Yahoo Finance error");
      res.status(502).json({ error: "Upstream error from Yahoo Finance" });
      return;
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    req.log.error({ err, symbol }, "Failed to fetch from Yahoo Finance");
    res.status(500).json({ error: "Failed to fetch market data" });
  }
});

export default marketRouter;
