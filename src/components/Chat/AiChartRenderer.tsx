import React from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  ScatterChart, Scatter, BarChart, Bar
} from 'recharts';
import { AiChart } from '../../types/argo';

interface AiChartRendererProps {
  chart: AiChart;
}

const renderChart = (chart: AiChart) => {
  const commonTooltip = (
    <Tooltip
      contentStyle={{
        fontSize: 12,
        padding: '4px 8px',
        borderRadius: '0.5rem',
        border: '1px solid #e5e7eb',
        background: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(4px)',
      }}
      labelStyle={{ fontWeight: 'bold' }}
    />
  );

  switch (chart.type) {
    case 'time-series':
      return (
        <LineChart data={chart.data} margin={{ top: 5, right: 15, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey={chart.xKey} tick={{ fontSize: 10 }} stroke="#9ca3af" />
          <YAxis tick={{ fontSize: 10 }} stroke="#9ca3af" unit={chart.yUnit} />
          {commonTooltip}
          <Line type="monotone" dataKey={chart.yKey} stroke={chart.color} strokeWidth={2} dot={false} />
        </LineChart>
      );
    case 'ts-diagram':
      return (
        <ScatterChart data={chart.data} margin={{ top: 5, right: 15, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis type="number" dataKey={chart.xKey} name={chart.xLabel} unit={chart.xUnit} tick={{ fontSize: 10 }} stroke="#9ca3af" />
          <YAxis type="number" dataKey={chart.yKey} name={chart.yLabel} unit={chart.yUnit} tick={{ fontSize: 10 }} stroke="#9ca3af" />
          {commonTooltip}
          <Scatter data={chart.data} fill={chart.color} fillOpacity={0.6} shape="circle" />
        </ScatterChart>
      );
    case 'bar':
      return (
        <BarChart data={chart.data} layout="vertical" margin={{ top: 5, right: 15, left: 5, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis type="number" tick={{ fontSize: 10 }} stroke="#9ca3af" />
          <YAxis type="category" dataKey={chart.xKey} tick={{ fontSize: 10 }} stroke="#9ca3af" width={50} />
          {commonTooltip}
          <Bar dataKey={chart.yKey} fill={chart.color} />
        </BarChart>
      );
    default:
      return null;
  }
};

export const AiChartRenderer: React.FC<AiChartRendererProps> = ({ chart }) => {
  return (
    <div className="h-48 w-full bg-gray-50/50 rounded-lg p-2 border border-gray-200/80">
      <ResponsiveContainer width="100%" height="100%">
        {renderChart(chart)}
      </ResponsiveContainer>
    </div>
  );
};
