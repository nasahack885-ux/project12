import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArgoProfile } from '../../types/argo';

interface TSChartProps {
  profile: ArgoProfile;
}

export const TSChart: React.FC<TSChartProps> = ({ profile }) => {
  const data = profile.pressures.map((_, index) => ({
    temperature: profile.temperatures?.[index],
    salinity: profile.salinities?.[index],
  })).filter(d => d.temperature != null && d.salinity != null);

  if (data.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h3 className="text-md font-semibold text-gray-800 mb-4">
        T-S Diagram
      </h3>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 5, right: 20, bottom: 20, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="temperature" type="number" name="Temperature" unit="°C"
              domain={['dataMin - 1', 'dataMax + 1']} tick={{ fontSize: 10 }} stroke="#9ca3af"
              label={{ value: 'Temperature (°C)', position: 'insideBottom', offset: -10, fontSize: 12 }}
            />
            <YAxis 
              dataKey="salinity" type="number" name="Salinity" unit="PSU"
              domain={['dataMin - 0.1', 'dataMax + 0.1']} tick={{ fontSize: 10 }} stroke="#9ca3af"
              label={{ value: 'Salinity (PSU)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 12 }}
            />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ fontSize: 12, padding: '4px 8px' }} />
            <Scatter data={data} fill="#3b82f6" fillOpacity={0.6} shape="circle" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
