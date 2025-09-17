import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Calendar,
  Filter,
  BarChart3,
  PieChart,
  TrendingUp,
  Globe,
  Clock,
  Share2
} from 'lucide-react';
import { motion } from 'framer-motion';

export const ReportsPage: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [selectedRegion, setSelectedRegion] = useState('global');

  const reportTemplates = [
    {
      id: 1,
      name: 'Monthly Ocean Summary',
      description: 'Comprehensive monthly overview of global ocean conditions',
      type: 'summary',
      icon: Globe,
      lastGenerated: '2 hours ago',
      frequency: 'Monthly',
      format: 'PDF',
      size: '2.4 MB'
    },
    {
      id: 2,
      name: 'Data Quality Assessment',
      description: 'Analysis of float performance and data reliability',
      type: 'quality',
      icon: BarChart3,
      lastGenerated: '1 day ago',
      frequency: 'Weekly',
      format: 'PDF + Excel',
      size: '1.8 MB'
    },
    {
      id: 3,
      name: 'Regional Analysis Report',
      description: 'Detailed oceanographic analysis by region',
      type: 'regional',
      icon: PieChart,
      lastGenerated: '3 days ago',
      frequency: 'Bi-weekly',
      format: 'PDF',
      size: '3.1 MB'
    },
    {
      id: 4,
      name: 'Trend Analysis',
      description: 'Long-term trends in temperature, salinity, and oxygen',
      type: 'trends',
      icon: TrendingUp,
      lastGenerated: '1 week ago',
      frequency: 'Quarterly',
      format: 'PDF + Data',
      size: '4.2 MB'
    }
  ];

  const recentReports = [
    {
      id: 1,
      title: 'January 2025 Ocean Summary',
      type: 'Monthly Summary',
      generatedAt: '2025-01-22 14:30',
      downloadCount: 156,
      status: 'completed',
      format: 'PDF',
      size: '2.4 MB'
    },
    {
      id: 2,
      title: 'Week 3 Data Quality Report',
      type: 'Quality Assessment',
      generatedAt: '2025-01-21 09:15',
      downloadCount: 89,
      status: 'completed',
      format: 'Excel',
      size: '1.8 MB'
    },
    {
      id: 3,
      title: 'Indian Ocean Regional Analysis',
      type: 'Regional Report',
      generatedAt: '2025-01-20 16:45',
      downloadCount: 234,
      status: 'completed',
      format: 'PDF',
      size: '3.1 MB'
    },
    {
      id: 4,
      title: 'Q4 2024 Trend Analysis',
      type: 'Quarterly Trends',
      generatedAt: '2025-01-15 11:20',
      downloadCount: 445,
      status: 'completed',
      format: 'PDF + Data',
      size: '4.2 MB'
    },
    {
      id: 5,
      title: 'December 2024 BGC Summary',
      type: 'BGC Analysis',
      generatedAt: '2025-01-10 13:00',
      downloadCount: 178,
      status: 'completed',
      format: 'PDF',
      size: '2.9 MB'
    }
  ];

  const reportStats = [
    {
      label: 'Reports Generated',
      value: '1,247',
      change: '+12.5%',
      changeType: 'increase',
      icon: FileText,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      label: 'Total Downloads',
      value: '15,832',
      change: '+8.3%',
      changeType: 'increase',
      icon: Download,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      label: 'Automated Reports',
      value: '89%',
      change: '+2.1%',
      changeType: 'increase',
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      label: 'Shared Reports',
      value: '432',
      change: '+15.7%',
      changeType: 'increase',
      icon: Share2,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  const periods = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'yearly', label: 'Yearly' }
  ];

  const regions = [
    { value: 'global', label: 'Global Ocean' },
    { value: 'pacific', label: 'Pacific Ocean' },
    { value: 'atlantic', label: 'Atlantic Ocean' },
    { value: 'indian', label: 'Indian Ocean' },
    { value: 'southern', label: 'Southern Ocean' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'processing': return 'text-blue-600 bg-blue-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6 h-full overflow-y-auto pr-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <FileText className="h-8 w-8 text-primary-500 mr-3" />
            Reports & Analytics
          </h1>
          <p className="text-gray-600 mt-1">Generate and manage oceanographic reports</p>
        </div>
        
        <div className="flex gap-2 mt-4 sm:mt-0">
          <button className="flex items-center px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors">
            <Download className="h-4 w-4 mr-2" />
            Generate Report
          </button>
          <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="h-4 w-4 mr-2" />
            Custom Report
          </button>
        </div>
      </div>

      {/* Report Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        {reportStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className={`${stat.bgColor} rounded-lg p-6 border`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                  <p className="text-xs text-green-600 flex items-center mt-1">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {stat.change} this month
                  </p>
                </div>
                <Icon className={`h-8 w-8 ${stat.color}`} />
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* Report Templates */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Report Templates</h2>
            <div className="flex gap-4">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {periods.map(period => (
                  <option key={period.value} value={period.value}>{period.label}</option>
                ))}
              </select>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {regions.map(region => (
                  <option key={region.value} value={region.value}>{region.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reportTemplates.map((template, index) => {
              const Icon = template.icon;
              return (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        <Icon className="h-6 w-6 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
                        <p className="text-sm text-gray-600">{template.description}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                    <div>
                      <span className="font-medium">Frequency:</span> {template.frequency}
                    </div>
                    <div>
                      <span className="font-medium">Format:</span> {template.format}
                    </div>
                    <div>
                      <span className="font-medium">Last Generated:</span> {template.lastGenerated}
                    </div>
                    <div>
                      <span className="font-medium">Size:</span> {template.size}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button className="flex-1 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors">
                      Generate Now
                    </button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                      Schedule
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Recent Reports */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Recent Reports</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Report
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Generated
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Downloads
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentReports.map((report, index) => (
                <motion.tr
                  key={report.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-gray-50"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{report.title}</div>
                      <div className="text-sm text-gray-500">{report.format} • {report.size}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{report.type}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      {report.generatedAt}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{report.downloadCount}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-primary-600 hover:text-primary-900">Download</button>
                      <button className="text-gray-600 hover:text-gray-900">Share</button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};
