import React, { useState } from 'react';
import { 
  TrendingUp, 
  Filter, 
  Download, 
  Calendar,
  MapPin,
  Thermometer,
  Droplets,
  Activity
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter } from 'recharts';
import { motion } from 'framer-motion';

export const AnalysisPage: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState('global');
  const [selectedTimeRange, setSelectedTimeRange] = useState('1year');
  const [selectedParameter, setSelectedParameter] = useState('temperature');

  // Mock data for charts
  const temperatureTrends = [
    { month: 'Jan', surface: 24.5, deep: 4.2, avg: 14.3 },
    { month: 'Feb', surface: 24.8, deep: 4.1, avg: 14.4 },
    { month: 'Mar', surface: 25.2, deep: 4.0, avg: 14.6 },
    { month: 'Apr', surface: 26.1, deep: 3.9, avg: 15.0 },
    { month: 'May', surface: 27.3, deep: 3.8, avg: 15.5 },
    { month: 'Jun', surface: 28.2, deep: 3.7, avg: 15.9 },
    { month: 'Jul', surface: 28.8, deep: 3.6, avg: 16.2 },
    { month: 'Aug', surface: 28.9, deep: 3.5, avg: 16.2 },
    { month: 'Sep', surface: 28.1, deep: 3.6, avg: 15.8 },
    { month: 'Oct', surface: 27.2, deep: 3.7, avg: 15.4 },
    { month: 'Nov', surface: 26.0, deep: 3.9, avg: 14.9 },
    { month: 'Dec', surface: 25.1, deep: 4.1, avg: 14.6 },
  ];

  const salinityData = [
    { depth: 0, pacific: 34.2, atlantic: 35.1, indian: 34.8 },
    { depth: 100, pacific: 34.5, atlantic: 35.3, indian: 35.0 },
    { depth: 500, pacific: 34.8, atlantic: 35.0, indian: 34.9 },
    { depth: 1000, pacific: 34.7, atlantic: 34.9, indian: 34.8 },
    { depth: 2000, pacific: 34.6, atlantic: 34.8, indian: 34.7 },
  ];

  const regionalStats = [
    { region: 'N. Pacific', floats: 847, profiles: 12450, quality: 98.2 },
    { region: 'N. Atlantic', floats: 623, profiles: 9876, quality: 97.8 },
    { region: 'Indian', floats: 534, profiles: 8234, quality: 98.5 },
    { region: 'Southern', floats: 421, profiles: 6789, quality: 97.1 },
    { region: 'Mediterranean', floats: 289, profiles: 4321, quality: 99.1 },
  ];

  const correlationData = [
    { temp: 15.2, salinity: 34.5, oxygen: 245 },
    { temp: 18.7, salinity: 34.8, oxygen: 220 },
    { temp: 22.1, salinity: 35.1, oxygen: 195 },
    { temp: 25.8, salinity: 35.4, oxygen: 180 },
    { temp: 28.3, salinity: 35.8, oxygen: 165 },
    { temp: 14.9, salinity: 34.3, oxygen: 250 },
    { temp: 19.2, salinity: 34.9, oxygen: 215 },
    { temp: 23.5, salinity: 35.2, oxygen: 190 },
    { temp: 26.7, salinity: 35.6, oxygen: 175 },
  ];

  const regions = [
    { value: 'global', label: 'Global Ocean' },
    { value: 'pacific', label: 'Pacific Ocean' },
    { value: 'atlantic', label: 'Atlantic Ocean' },
    { value: 'indian', label: 'Indian Ocean' },
    { value: 'southern', label: 'Southern Ocean' },
  ];

  const timeRanges = [
    { value: '3months', label: 'Last 3 Months' },
    { value: '6months', label: 'Last 6 Months' },
    { value: '1year', label: 'Last Year' },
    { value: '5years', label: 'Last 5 Years' },
  ];

  const parameters = [
    { value: 'temperature', label: 'Temperature', icon: Thermometer },
    { value: 'salinity', label: 'Salinity', icon: Droplets },
    { value: 'oxygen', label: 'Oxygen', icon: Activity },
  ];

  return (
    <div className="space-y-6 h-full overflow-y-auto pr-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <TrendingUp className="h-8 w-8 text-primary-500 mr-3" />
            Ocean Data Analysis
          </h1>
          <p className="text-gray-600 mt-1">Deep insights into global ocean conditions and trends</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 mt-4 sm:mt-0">
          <button className="flex items-center px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors">
            <Download className="h-4 w-4 mr-2" />
            Export Analysis
          </button>
          <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="h-4 w-4 mr-2" />
            Advanced Filters
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              <MapPin className="h-4 w-4 mr-1" />
              Region
            </label>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {regions.map(region => (
                <option key={region.value} value={region.value}>{region.label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              Time Range
            </label>
            <select
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {timeRanges.map(range => (
                <option key={range.value} value={range.value}>{range.label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Parameter</label>
            <div className="flex gap-2">
              {parameters.map(param => {
                const Icon = param.icon;
                return (
                  <button
                    key={param.value}
                    onClick={() => setSelectedParameter(param.value)}
                    className={`flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedParameter === param.value
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Icon className="h-4 w-4 mr-1" />
                    {param.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Analysis Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature Trends */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Temperature Trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={temperatureTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="surface" stroke="#ef4444" strokeWidth={2} name="Surface (°C)" />
                <Line type="monotone" dataKey="deep" stroke="#3b82f6" strokeWidth={2} name="Deep (°C)" />
                <Line type="monotone" dataKey="avg" stroke="#10b981" strokeWidth={2} name="Average (°C)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Salinity Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Salinity by Ocean Basin</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salinityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="depth" tick={{ fontSize: 12 }} unit="m"/>
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="pacific" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} name="Pacific" />
                <Area type="monotone" dataKey="atlantic" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} name="Atlantic" />
                <Area type="monotone" dataKey="indian" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} name="Indian" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Regional Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Regional Coverage</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalStats} layout="vertical" margin={{left: 20}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis dataKey="region" type="category" tick={{ fontSize: 12 }} width={80} />
                <Tooltip />
                <Bar dataKey="floats" fill="#3b82f6" name="Active Floats" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Parameter Correlation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Temperature vs Oxygen Correlation</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart data={correlationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="temp" name="Temperature" unit="°C" tick={{ fontSize: 12 }} type="number" />
                <YAxis dataKey="oxygen" name="Oxygen" unit="μmol/kg" tick={{ fontSize: 12 }} type="number"/>
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter data={correlationData} fill="rgb(37, 150, 190)" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <div className="bg-gradient-to-br from-blue-50 to-primary-50 rounded-lg p-6 border border-primary-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-primary-600">Total Profiles</p>
              <p className="text-2xl font-bold text-primary-900">42,670</p>
              <p className="text-xs text-primary-600">+5.2% this month</p>
            </div>
            <Thermometer className="h-8 w-8 text-primary-500" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Data Quality</p>
              <p className="text-2xl font-bold text-green-900">98.4%</p>
              <p className="text-xs text-green-600">+0.3% this month</p>
            </div>
            <Activity className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-6 border border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Coverage Area</p>
              <p className="text-2xl font-bold text-orange-900">89.7%</p>
              <p className="text-xs text-orange-600">Global ocean</p>
            </div>
            <MapPin className="h-8 w-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg p-6 border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">BGC Sensors</p>
              <p className="text-2xl font-bold text-purple-900">1,247</p>
              <p className="text-xs text-purple-600">Active sensors</p>
            </div>
            <Droplets className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </motion.div>
    </div>
  );
};
