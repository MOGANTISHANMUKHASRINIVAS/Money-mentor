import React from 'react';
import { TrendingUp, TrendingDown, BarChart3, Banknote } from 'lucide-react';

interface StockCardProps {
  data: any;
  loading?: boolean;
}

const formatCurrency = (value: number, currency?: string) => {
  if (currency === 'INR') return `₹${value?.toLocaleString('en-IN')}`;
  if (currency === 'USD') return `$${value?.toLocaleString('en-US')}`;
  return `${value?.toLocaleString()}`;
};

const formatMarketCap = (value: number, currency?: string) => {
  const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : '';
  if (value >= 1e12) return `${symbol}${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `${symbol}${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e7) return `${symbol}${(value / 1e7).toFixed(1)}Cr`;
  return `${symbol}${value?.toLocaleString()}`;
};

const StockCard: React.FC<StockCardProps> = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="glass glass-card">
        <div className="stock-card-header">
          <div>
            <div className="skeleton" style={{ width: 80, height: 14, marginBottom: 8 }} />
            <div className="skeleton" style={{ width: 160, height: 22 }} />
          </div>
          <div className="skeleton" style={{ width: 36, height: 36, borderRadius: 10 }} />
        </div>
        <div className="skeleton" style={{ width: 180, height: 38, marginBottom: 8 }} />
        <div className="skeleton" style={{ width: 60, height: 16 }} />
      </div>
    );
  }

  if (!data) return null;

  const isUp = (data.regularMarketChangePercent ?? 0) >= 0;
  const changePercent = data.regularMarketChangePercent?.toFixed(2) ?? '0.00';

  return (
    <div className="glass glass-card fade-in">
      <div className="stock-card-header">
        <div>
          <div className="stock-card-ticker">{data.symbol}</div>
          <div className="stock-card-name">{data.name || data.displayName || 'Unknown'}</div>
        </div>
        <div className={`trend-badge ${isUp ? 'bg-up' : 'bg-down'}`}>
          {isUp ? <TrendingUp size={18} className="up" /> : <TrendingDown size={18} className="down" />}
        </div>
      </div>

      <div className="stock-price-row">
        <span className="stock-price">
          {formatCurrency(data.regularMarketPrice, data.currency)}
        </span>
        <span className={`stock-change ${isUp ? 'bg-up up' : 'bg-down down'}`}>
          {isUp ? '+' : ''}{changePercent}%
        </span>
      </div>

      <div className="stock-meta">
        <div className="stock-meta-item">
          <BarChart3 size={13} />
          <span>Vol: {data.regularMarketVolume?.toLocaleString()}</span>
        </div>
        <div className="stock-meta-item">
          <Banknote size={13} />
          <span>Cap: {formatMarketCap(data.marketCap, data.currency)}</span>
        </div>
      </div>
    </div>
  );
};

export default StockCard;
