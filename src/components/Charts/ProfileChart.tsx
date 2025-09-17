import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArgoProfile } from '../../types/argo';

interface ProfileChartProps {
  profile: ArgoProfile;
  parameter: 'temperature' | 'salinity' | 'oxygen';
}

export const ProfileChart: React.FC<ProfileChartProps> = ({ profile, parameter }) => {
  const data = profile.pressures.map((pressure, index) => ({
    depth: pressure,
    temperature: profile.temperatures?.[index],
    salinity: profile.salinities?.[index],
    oxygen: profile.oxygens?.[index],
  }));

  const configs = {
    temperature: { key: 'temperature', name: 'Temperature', color: '#ef4444', unit: '°C' },
    salinity: { key: 'salinity', name: 'Salinity', color: '#3b82f6', unit: 'PSU' },
    oxygen: { key: 'oxygen', name: 'Oxygen', color: '#10b981', unit: 'μmol/kg' },
  };

  const config = configs[parameter];
  const chartData = data.filter(d => d[config.key] != null);

  if (chartData.length === 0) {
    return null; // Don't render chart if no data for this parameter
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h3 className="text-md font-semibold text-gray-800 mb-4">
        {config.name} Profile
      </h3>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey={config.key} type="number" domain={['dataMin', 'dataMax']}
              tick={{ fontSize: 10 }} stroke="#9ca3af"
              label={{ value: config.unit, position: 'insideBottom', offset: -10, fontSize: 12 }}
            />
            <YAxis 
              dataKey="depth" type="number" reversed domain={[0, 'dataMax']}
              tick={{ fontSize: 10 }} stroke="#9ca3af"
              label={{ value: 'Depth (m)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{ fontSize: 12, padding: '4px 8px' }}
              labelStyle={{ fontWeight: 'bold' }}
              formatter={(value: any) => [`${value.toFixed(2)} ${config.unit}`, null]}
              labelFormatter={(label) => `Depth: ${label}m`}
            />
            <Line 
              type="monotone" dataKey={config.key} stroke={config.color}
              strokeWidth={2} dot={false} connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
