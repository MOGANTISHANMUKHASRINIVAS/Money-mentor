import React, { useRef, useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
} from 'chart.js';
import type { ScriptableContext } from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
  annotationPlugin
);

interface StockChartProps {
  data: any[];
  symbol: string;
}

const StockChart: React.FC<StockChartProps> = ({ data, symbol }) => {
  const isUp = data.length >= 2 && data[data.length - 1].close >= data[0].close;
  const openPrice = data.length > 0 ? data[0].close : 0;
  const currentPrice = data.length > 0 ? data[data.length - 1].close : 0;
  const changePercent = openPrice > 0 ? (((currentPrice - openPrice) / openPrice) * 100).toFixed(2) : '0.00';

  const lineColor = isUp ? '#00ffaa' : '#ff0055';
  const glowColor = isUp ? 'rgba(0, 255, 170, 0.6)' : 'rgba(255, 0, 85, 0.6)';

  const getGradient = (context: ScriptableContext<'line'>) => {
    const chart = context.chart;
    const { ctx, chartArea } = chart;
    if (!chartArea) return undefined;
    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    if (isUp) {
      gradient.addColorStop(0, 'rgba(0, 255, 170, 0.35)');
      gradient.addColorStop(0.6, 'rgba(0, 255, 170, 0.08)');
      gradient.addColorStop(1, 'rgba(0, 255, 170, 0.0)');
    } else {
      gradient.addColorStop(0, 'rgba(255, 0, 85, 0.35)');
      gradient.addColorStop(0.6, 'rgba(255, 0, 85, 0.08)');
      gradient.addColorStop(1, 'rgba(255, 0, 85, 0.0)');
    }
    return gradient;
  };

  const chartData = {
    labels: data.map((d) => d.date),
    datasets: [
      {
        fill: true,
        label: `${symbol} Price`,
        data: data.map((d) => d.close),
        borderColor: lineColor,
        backgroundColor: getGradient,
        tension: 0.3,
        pointRadius: 0,
        pointHoverRadius: 7,
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: lineColor,
        pointHoverBorderWidth: 3,
        borderWidth: 2.5,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(3, 8, 17, 0.95)',
        titleColor: '#00f3ff',
        titleFont: { size: 11, family: 'Share Tech Mono' },
        bodyColor: '#fff',
        bodyFont: { size: 16, weight: 'bold', family: 'Inter' },
        borderColor: 'rgba(0, 243, 255, 0.3)',
        borderWidth: 1,
        padding: { top: 10, bottom: 10, left: 14, right: 14 },
        cornerRadius: 4,
        displayColors: false,
        caretPadding: 8,
        caretSize: 6,
        callbacks: {
          title: (items: any[]) => items[0]?.label || '',
          label: (ctx: any) => {
            const val = ctx.parsed.y?.toLocaleString('en-IN');
            return `₹ ${val}`;
          },
          afterLabel: (ctx: any) => {
            const diff = ctx.parsed.y - openPrice;
            const pct = ((diff / openPrice) * 100).toFixed(2);
            const sign = diff >= 0 ? '+' : '';
            return `${sign}${diff.toFixed(2)}  (${sign}${pct}%)`;
          },
        },
      },
      annotation: {
        annotations: {
          previousCloseLine: {
            type: 'line',
            yMin: openPrice,
            yMax: openPrice,
            borderColor: 'rgba(0, 243, 255, 0.4)',
            borderWidth: 1,
            borderDash: [6, 4],
            label: {
              display: true,
              content: `Open: ₹${openPrice.toLocaleString('en-IN')}`,
              position: 'start',
              backgroundColor: 'rgba(0, 243, 255, 0.15)',
              color: '#00f3ff',
              font: { size: 10, family: 'Share Tech Mono' },
              padding: { top: 3, bottom: 3, left: 6, right: 6 },
            },
          },
          currentPriceLine: {
            type: 'line',
            yMin: currentPrice,
            yMax: currentPrice,
            borderColor: lineColor,
            borderWidth: 1.5,
            borderDash: [3, 3],
            label: {
              display: true,
              content: `₹${currentPrice.toLocaleString('en-IN')}`,
              position: 'end',
              backgroundColor: lineColor,
              color: isUp ? '#000' : '#fff',
              font: { size: 11, weight: 'bold', family: 'Share Tech Mono' },
              padding: { top: 4, bottom: 4, left: 8, right: 8 },
            },
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: {
          color: 'rgba(255,255,255,0.3)',
          font: { size: 10, family: 'Share Tech Mono' },
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 6,
        },
      },
      y: {
        position: 'right' as const,
        grid: {
          color: 'rgba(0, 243, 255, 0.06)',
          drawTicks: false,
          lineWidth: 1,
        },
        border: { display: false },
        ticks: {
          color: 'rgba(255,255,255,0.5)',
          font: { size: 11, family: 'Share Tech Mono', weight: 'bold' as const },
          padding: 12,
          callback: (value: number) => value.toLocaleString('en-IN'),
        },
      },
    },
  };

  return (
    <div className="glass fade-in" style={{ padding: 24 }}>
      <div className="chart-header">
        <div>
          <h3 className="chart-title">{symbol} Historical Trend</h3>
          <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
            <span style={{
              fontSize: 22, fontWeight: 800, color: '#fff',
              textShadow: `0 0 10px ${glowColor}`,
              fontFamily: 'Inter',
            }}>
              ₹{currentPrice.toLocaleString('en-IN')}
            </span>
            <span style={{
              fontSize: 14, fontWeight: 700,
              color: isUp ? '#00ffaa' : '#ff0055',
              backgroundColor: isUp ? 'rgba(0,255,170,0.1)' : 'rgba(255,0,85,0.1)',
              border: `1px solid ${isUp ? 'rgba(0,255,170,0.3)' : 'rgba(255,0,85,0.3)'}`,
              padding: '3px 10px', borderRadius: 2,
              display: 'flex', alignItems: 'center',
              fontFamily: 'Share Tech Mono',
            }}>
              {isUp ? '▲' : '▼'} {isUp ? '+' : ''}{changePercent}%
            </span>
          </div>
        </div>
        <span className="chart-badge">Last 30 Days</span>
      </div>
      <div className="chart-container" style={{ height: 320, marginTop: 12 }}>
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
};

export default StockChart;
