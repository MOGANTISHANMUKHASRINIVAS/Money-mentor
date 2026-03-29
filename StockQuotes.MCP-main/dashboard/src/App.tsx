import { useState, useEffect, useRef } from 'react';
import { Search, Activity, RefreshCw } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import StockCard from './components/StockCard';
import StockChart from './components/StockChart';
import Globe from './components/Globe';
import './index.css';

interface SearchResult {
  symbol: string;
  name: string;
  exchange: string;
  type: string;
}

function App() {
  const [ticker, setTicker] = useState('RELIANCE.NS');
  const [searchInput, setSearchInput] = useState('RELIANCE.NS');
  const [quote, setQuote] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Autocomplete
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchData = async (symbol: string) => {
    setLoading(true);
    setError('');
    setQuote(null);
    setHistory([]);
    try {
      const quoteRes = await fetch(`/api/api/quote?ticker=${encodeURIComponent(symbol)}`);
      const quoteData = await quoteRes.json();
      if (quoteData.error) throw new Error(quoteData.error);
      setQuote(quoteData);

      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const toDate = now.toISOString().split('T')[0];
      const fromDate = thirtyDaysAgo.toISOString().split('T')[0];

      const historyRes = await fetch(
        `/api/api/history?ticker=${encodeURIComponent(symbol)}&fromDate=${fromDate}&toDate=${toDate}`
      );
      const historyData = await historyRes.json();
      if (historyData.error) throw new Error(historyData.error);
      setHistory(historyData.closingPrices || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const searchStocks = async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`/api/api/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setSuggestions(data.results || []);
      setShowSuggestions(true);
    } catch {
      setSuggestions([]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchStocks(value), 300);
  };

  const selectSuggestion = (symbol: string) => {
    setSearchInput(symbol);
    setTicker(symbol);
    setShowSuggestions(false);
    setSuggestions([]);
    fetchData(symbol);
  };

  useEffect(() => {
    fetchData(ticker);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const input = searchInput.trim().toUpperCase();
    if (input) {
      setShowSuggestions(false);
      setTicker(input);
      fetchData(input);
    }
  };

  return (
    <>
      {/* 3D Background */}
      <div className="globe-container">
        <Canvas camera={{ position: [0, 0, 7], fov: 60 }}>
          <Globe />
        </Canvas>
      </div>

      <div className="dashboard">
        <header className="header glass">
          <div className="logo-group">
            <Activity color="#00f3ff" size={28} />
            <div>
              <div className="logo-title">DATA_STATISTICS_PLATFORM</div>
              <div className="logo-subtitle">Global Stock Network System initialized...</div>
            </div>
          </div>

          <form onSubmit={handleSearch} className="search-form">
            <div className="search-wrapper" ref={wrapperRef}>
              <Search className="search-icon" size={16} />
              <input
                name="search"
                type="text"
                placeholder="[ SEARCH TARGET ]"
                className="input-glass"
                value={searchInput}
                onChange={handleInputChange}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                autoComplete="off"
              />
              {showSuggestions && suggestions.length > 0 && (
                <div className="autocomplete-dropdown">
                  {suggestions.map((s, i) => (
                    <button
                      key={i}
                      type="button"
                      className="autocomplete-item"
                      onClick={() => selectSuggestion(s.symbol)}
                    >
                      <div className="autocomplete-symbol">{s.symbol}</div>
                      <div className="autocomplete-name">{s.name}</div>
                      <div className="autocomplete-exchange">{s.exchange}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="submit" className="btn-primary">Execute</button>
          </form>
        </header>

        <main className="main-grid">
          {/* Left Panel: Stats */}
          <aside className="left-panel">
            <StockCard data={quote} loading={loading} />

            <div className="glass glass-card">
              <div className="stats-header">
                <span className="stats-title">[ OPERATING INDICATORS ]</span>
                <button onClick={() => fetchData(ticker)} className="refresh-btn">
                  <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                </button>
              </div>
              {quote && (
                <div>
                  <StatRow label="DAY RANGE" value={`${quote.regularMarketDayLow?.toLocaleString()} - ${quote.regularMarketDayHigh?.toLocaleString()}`} />
                  <StatRow label="52W RANGE" value={`${quote.fiftyTwoWeekLow?.toLocaleString()} - ${quote.fiftyTwoWeekHigh?.toLocaleString()}`} />
                  <StatRow label="EXCHANGE" value={quote.fullExchangeName || quote.exchange || '—'} />
                  <StatRow label="P/E RATIO" value={quote.trailingPE?.toFixed(2) || 'N/A'} />
                  <StatRow label="EPS" value={quote.epsTrailingTwelveMonths?.toFixed(2) || 'N/A'} />
                  <StatRow label="50D AVG" value={quote.fiftyDayAverage?.toLocaleString() || 'N/A'} />
                  <StatRow label="200D AVG" value={quote.twoHundredDayAverage?.toLocaleString() || 'N/A'} />
                </div>
              )}
            </div>
          </aside>

          {/* Right Panel: Charts */}
          <aside className="right-panel chart-panel">
            <div className="glass glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div className="chart-header">
                <h3 className="chart-title">[ FINANCIAL TREND ]</h3>
                <span style={{ fontSize: 10, color: '#00f3ff', opacity: 0.5 }}>T-30 DAYS</span>
              </div>
              <div className="chart-container">
                {history.length > 0 && <StockChart data={history} symbol={ticker} />}
                {error && <div style={{ color: '#ff0055', textAlign: 'center', marginTop: 50 }}>{error}</div>}
              </div>
            </div>
            
            {quote && (
              <div className="glass glass-card" style={{ marginTop: 'auto' }}>
                 <div className="chart-header">
                <h3 className="chart-title">[ TOTAL ASSETS CAP ]</h3>
              </div>
                <div style={{ fontSize: 32, fontWeight: 800, color: '#fff', textShadow: '0 0 10px #00f3ff' }}>
                  {formatMarketCap(quote.marketCap, quote.currency)}
                </div>
              </div>
            )}
          </aside>
        </main>

        <footer className="footer">
          // SYSTEM ONLINE // STOCK_QUOTES MCP CONNECTED // {new Date().toISOString()} //
        </footer>
      </div>
    </>
  );
}

function formatMarketCap(value: number, currency?: string) {
  if (!value) return 'N/A';
  const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : '';
  if (value >= 1e12) return `${symbol}${(value / 1e12).toFixed(2)} Trillion`;
  if (value >= 1e9)  return `${symbol}${(value / 1e9).toFixed(2)} Billion`;
  if (value >= 1e7)  return `${symbol}${(value / 1e7).toFixed(2)} Crore`;
  return `${symbol}${value?.toLocaleString()}`;
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-row">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  );
}

export default App;
