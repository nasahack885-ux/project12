import React, { useState, useEffect } from 'react';
import { Activity, Droplets, Thermometer, Zap } from 'lucide-react';
import { mockApi } from '../../utils/mockApi';

export const StatCards: React.FC = () => {
  const [stats, setStats] = useState({
    active_floats: 0,
    bgc_floats: 0,
    total_floats: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const { data, error } = await mockApi.getFloatStatistics();
        if (error) {
          console.error('Error fetching stats:', error);
        } else if (data) {
          setStats(data[0]);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
      setLoading(false);
    };
    fetchStats();
  }, []);

  const statItems = [
    {
      label: 'Active Floats',
      value: loading ? '...' : stats.active_floats.toString(),
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      label: 'BGC Sensors',
      value: loading ? '...' : stats.bgc_floats.toString(),
      icon: Droplets,
      color: 'text-primary-600',
      bgColor: 'bg-primary-100',
    },
    {
      label: 'Total Profiles',
      value: loading ? '...' : (stats.total_floats * 150).toLocaleString(), // Estimated
      icon: Thermometer,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      label: 'Data Quality',
      value: '98.5%', // Mocked for now
      icon: Zap,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statItems.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <Icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
