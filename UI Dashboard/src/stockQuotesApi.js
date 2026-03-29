// @ts-nocheck
// Calls Yahoo Finance v8 API directly (same source as StockQuotes MCP server)
// Used for real-time stock/MF quote enrichment after CSV upload

const YF_BASE = "https://query1.finance.yahoo.com";
const CORS_PROXY = "https://api.allorigins.win/raw?url=";

async function yfFetch(path) {
  const url = `${YF_BASE}${path}`;
  try {
    // Try direct first (works in some environments)
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (res.ok) return res.json();
  } catch { /* fall through to proxy */ }
  // CORS proxy fallback
  const res = await fetch(`${CORS_PROXY}${encodeURIComponent(url)}`);
  if (!res.ok) throw new Error(`YF fetch failed: ${res.status}`);
  return res.json();
}

/**
 * Get real-time quote for a single ticker
 * Returns: { symbol, name, price, change, changePct, marketCap, pe, week52High, week52Low, volume }
 */
export async function getQuote(ticker) {
  try {
    const data = await yfFetch(
      `/v8/finance/quote?symbols=${encodeURIComponent(ticker)}&fields=regularMarketPrice,regularMarketChange,regularMarketChangePercent,shortName,marketCap,trailingPE,fiftyTwoWeekHigh,fiftyTwoWeekLow,regularMarketVolume,currency`
    );
    const q = data?.quoteResponse?.result?.[0];
    if (!q) return null;
    return {
      symbol: q.symbol,
      name: q.shortName || q.symbol,
      price: q.regularMarketPrice,
      change: q.regularMarketChange,
      changePct: q.regularMarketChangePercent,
      marketCap: q.marketCap,
      pe: q.trailingPE,
      week52High: q.fiftyTwoWeekHigh,
      week52Low: q.fiftyTwoWeekLow,
      volume: q.regularMarketVolume,
      currency: q.currency || "INR",
      dayHigh: q.regularMarketDayHigh,
      dayLow: q.regularMarketDayLow,
    };
  } catch {
    return null;
  }
}

/**
 * Get quotes for multiple tickers in one call
 */
export async function getQuotes(tickers) {
  if (!tickers.length) return {};
  try {
    const symbols = tickers.map(t => encodeURIComponent(t)).join(",");
    const data = await yfFetch(
      `/v8/finance/quote?symbols=${symbols}&fields=regularMarketPrice,regularMarketChange,regularMarketChangePercent,shortName,marketCap,trailingPE,fiftyTwoWeekHigh,fiftyTwoWeekLow,regularMarketVolume,currency`
    );
    const results = data?.quoteResponse?.result || [];
    const map = {};
    for (const q of results) {
      map[q.symbol] = {
        symbol: q.symbol,
        name: q.shortName || q.symbol,
        price: q.regularMarketPrice,
        change: q.regularMarketChange,
        changePct: q.regularMarketChangePercent,
        marketCap: q.marketCap,
        pe: q.trailingPE,
        week52High: q.fiftyTwoWeekHigh,
        week52Low: q.fiftyTwoWeekLow,
        volume: q.regularMarketVolume,
        currency: q.currency || "INR",
        dayHigh: q.regularMarketDayHigh,
        dayLow: q.regularMarketDayLow,
      };
    }
    return map;
  } catch {
    return {};
  }
}

/**
 * Search for a ticker by name/symbol
 */
export async function searchTicker(query) {
  try {
    const data = await yfFetch(`/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=5&newsCount=0`);
    return (data?.quotes || []).map(q => ({
      symbol: q.symbol,
      name: q.shortname || q.longname || q.symbol,
      exchange: q.exchange,
    }));
  } catch {
    return [];
  }
}

/**
 * Parse a CSV portfolio file.
 * Supports two formats:
 *   1. Stocks CSV:  Symbol, Quantity, AvgCost  (or Ticker, Shares, BuyPrice)
 *   2. MF CSV:      FundName, Units, NAV, InvestedAmount  (CAMS-style)
 *
 * Returns { type: "stocks"|"mf", holdings: [...] }
 */
export function parsePortfolioCSV(text) {
  const lines = text.trim().split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) throw new Error("CSV must have a header row and at least one data row.");

  const header = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ""));

  // Detect type
  const isMF =
    header.some(h => ["fundname", "fund", "schemename", "scheme"].includes(h)) ||
    header.some(h => ["units", "nav"].includes(h));

  const holdings = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map(c => c.trim().replace(/^"|"$/g, ""));
    if (cols.every(c => !c)) continue;

    if (isMF) {
      // MF format: FundName, Units, NAV, InvestedAmount
      const nameIdx = header.findIndex(h => ["fundname","fund","schemename","scheme","name"].includes(h));
      const unitsIdx = header.findIndex(h => h === "units");
      const navIdx = header.findIndex(h => h === "nav" || h === "currentnav");
      const investedIdx = header.findIndex(h => ["invested","investedamount","purchaseamount","amount"].includes(h));
      const tickerIdx = header.findIndex(h => ["ticker","symbol","isin"].includes(h));

      holdings.push({
        type: "mf",
        name: cols[nameIdx] || `Fund ${i}`,
        ticker: cols[tickerIdx] || null,
        units: parseFloat(cols[unitsIdx]) || 0,
        nav: parseFloat(cols[navIdx]) || 0,
        invested: parseFloat(cols[investedIdx]) || 0,
      });
    } else {
      // Stocks format: Symbol, Quantity, AvgCost
      const symIdx = header.findIndex(h => ["symbol","ticker","stock","scrip"].includes(h));
      const qtyIdx = header.findIndex(h => ["quantity","qty","shares","units"].includes(h));
      const costIdx = header.findIndex(h => ["avgcost","avgprice","buyprice","purchaseprice","cost","price"].includes(h));

      const symbol = cols[symIdx] || cols[0];
      holdings.push({
        type: "stock",
        symbol: symbol.toUpperCase(),
        quantity: parseFloat(cols[qtyIdx] ?? cols[1]) || 0,
        avgCost: parseFloat(cols[costIdx] ?? cols[2]) || 0,
      });
    }
  }

  return { type: isMF ? "mf" : "stocks", holdings };
}

/**
 * Enrich parsed holdings with live Yahoo Finance data
 * For stocks: appends current price, P&L, change%
 * For MF: tries to find ticker via search, appends live NAV if found
 */
export async function enrichHoldings(parsed) {
  const { type, holdings } = parsed;

  if (type === "stocks") {
    // Add .NS suffix for Indian stocks if no exchange suffix
    const tickers = holdings.map(h =>
      h.symbol.includes(".") ? h.symbol : `${h.symbol}.NS`
    );
    const quotes = await getQuotes(tickers);

    return holdings.map((h, i) => {
      const ticker = tickers[i];
      const q = quotes[ticker] || quotes[h.symbol] || null;
      const currentPrice = q?.price || h.avgCost;
      const currentValue = currentPrice * h.quantity;
      const invested = h.avgCost * h.quantity;
      const pnl = currentValue - invested;
      const pnlPct = invested > 0 ? (pnl / invested) * 100 : 0;
      return {
        ...h,
        ticker,
        liveData: q,
        currentPrice,
        currentValue,
        invested,
        pnl,
        pnlPct,
      };
    });
  } else {
    // MF: use NAV from CSV, try to get live data if ticker provided
    const tickers = holdings.map(h => h.ticker).filter(Boolean);
    const quotes = tickers.length ? await getQuotes(tickers) : {};

    return holdings.map(h => {
      const q = h.ticker ? quotes[h.ticker] : null;
      const liveNav = q?.price || h.nav;
      const currentValue = liveNav * h.units;
      const invested = h.invested || h.nav * h.units;
      const pnl = currentValue - invested;
      const pnlPct = invested > 0 ? (pnl / invested) * 100 : 0;
      return {
        ...h,
        liveData: q,
        liveNav,
        currentValue,
        invested,
        pnl,
        pnlPct,
      };
    });
  }
}

/**
 * Fetch historical chart data for a ticker (last N days)
 * Returns array of { date, close, high, low, volume }
 */
export async function getHistoricalData(ticker, days = 30) {
  try {
    const to = new Date();
    const from = new Date();
    from.setDate(from.getDate() - days);
    const p1 = Math.floor(from.getTime() / 1000);
    const p2 = Math.floor(to.getTime() / 1000);
    const interval = days <= 7 ? "1h" : days <= 30 ? "1d" : "1wk";
    const data = await yfFetch(
      `/v8/finance/chart/${encodeURIComponent(ticker)}?period1=${p1}&period2=${p2}&interval=${interval}&includePrePost=false`
    );
    const result = data?.chart?.result?.[0];
    if (!result) return [];
    const timestamps = result.timestamp || [];
    const closes = result.indicators?.quote?.[0]?.close || [];
    const highs = result.indicators?.quote?.[0]?.high || [];
    const lows = result.indicators?.quote?.[0]?.low || [];
    const volumes = result.indicators?.quote?.[0]?.volume || [];
    return timestamps.map((ts, i) => ({
      date: new Date(ts * 1000).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      close: closes[i] ? Math.round(closes[i] * 100) / 100 : null,
      high: highs[i] ? Math.round(highs[i] * 100) / 100 : null,
      low: lows[i] ? Math.round(lows[i] * 100) / 100 : null,
      volume: volumes[i] || 0,
    })).filter(d => d.close !== null);
  } catch {
    return [];
  }
}

/** Calculate XIRR approximation (Newton-Raphson) */
export function calcXIRR(cashflows) {
  // cashflows: [{ amount, date }] — negative = investment, positive = current value
  if (cashflows.length < 2) return 0;
  let rate = 0.1;
  for (let iter = 0; iter < 100; iter++) {
    let f = 0, df = 0;
    const t0 = cashflows[0].date.getTime();
    for (const cf of cashflows) {
      const t = (cf.date.getTime() - t0) / (365.25 * 24 * 3600 * 1000);
      const v = cf.amount / Math.pow(1 + rate, t);
      f += v;
      df -= t * cf.amount / Math.pow(1 + rate, t + 1);
    }
    const newRate = rate - f / df;
    if (Math.abs(newRate - rate) < 1e-7) return newRate * 100;
    rate = newRate;
  }
  return rate * 100;
}
