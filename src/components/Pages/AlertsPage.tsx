import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Filter,
  Bell,
  Settings,
  Thermometer,
  Droplets,
  Activity,
  MapPin,
  Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';

export const AlertsPage: React.FC = () => {
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  const alerts = [
    {
      id: 1,
      type: 'data_quality',
      severity: 'high',
      title: 'Data Quality Issue',
      description: 'Float 2902886 reporting inconsistent salinity readings',
      location: '15.2°N, 68.4°E',
      timestamp: '2 minutes ago',
      status: 'active',
      floatId: '2902886',
      parameter: 'salinity',
      value: '35.8 PSU',
      threshold: '34.5-35.5 PSU'
    },
    {
      id: 2,
      type: 'communication',
      severity: 'critical',
      title: 'Communication Lost',
      description: 'No data received from Float 1901747 for 48 hours',
      location: '22.1°S, 159.3°W',
      timestamp: '1 hour ago',
      status: 'active',
      floatId: '1901747',
      parameter: 'all',
      value: 'No signal',
      threshold: '< 24 hours'
    },
    {
      id: 3,
      type: 'anomaly',
      severity: 'medium',
      title: 'Temperature Anomaly',
      description: 'Unusual temperature spike detected in Arabian Sea',
      location: '18.5°N, 65.2°E',
      timestamp: '3 hours ago',
      status: 'investigating',
      floatId: '4902345',
      parameter: 'temperature',
      value: '32.1°C',
      threshold: '< 30°C'
    },
    {
      id: 4,
      type: 'maintenance',
      severity: 'low',
      title: 'Scheduled Maintenance',
      description: 'Float 3901234 approaching battery low threshold',
      location: '45.7°N, 12.3°W',
      timestamp: '6 hours ago',
      status: 'scheduled',
      floatId: '3901234',
      parameter: 'battery',
      value: '15%',
      threshold: '< 20%'
    },
    {
      id: 5,
      type: 'data_quality',
      severity: 'medium',
      title: 'Oxygen Sensor Drift',
      description: 'BGC sensor showing gradual drift in oxygen measurements',
      location: '52.1°N, 28.4°W',
      timestamp: '12 hours ago',
      status: 'resolved',
      floatId: '2902998',
      parameter: 'oxygen',
      value: '195 μmol/kg',
      threshold: '200-250 μmol/kg'
    }
  ];

  const alertStats = [
    { label: 'Active Alerts', value: 3, color: 'text-red-600', bgColor: 'bg-red-50', icon: AlertTriangle },
    { label: 'Resolved Today', value: 8, color: 'text-green-600', bgColor: 'bg-green-50', icon: CheckCircle },
    { label: 'Under Investigation', value: 2, color: 'text-yellow-600', bgColor: 'bg-yellow-50', icon: Clock },
    { label: 'Total This Week', value: 15, color: 'text-blue-600', bgColor: 'bg-blue-50', icon: Bell },
  ];

  const severityOptions = [
    { value: 'all', label: 'All Severities' },
    { value: 'critical', label: 'Critical' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
  ];

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'communication', label: 'Communication' },
    { value: 'data_quality', label: 'Data Quality' },
    { value: 'anomaly', label: 'Anomaly' },
    { value: 'maintenance', label: 'Maintenance' },
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-red-600 bg-red-100';
      case 'investigating': return 'text-yellow-600 bg-yellow-100';
      case 'scheduled': return 'text-blue-600 bg-blue-100';
      case 'resolved': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getParameterIcon = (parameter: string) => {
    switch (parameter) {
      case 'temperature': return Thermometer;
      case 'salinity': return Droplets;
      case 'oxygen': return Activity;
      default: return AlertTriangle;
    }
  };

  const filteredAlerts = alerts.filter(alert => {
    if (selectedSeverity !== 'all' && alert.severity !== selectedSeverity) return false;
    if (selectedType !== 'all' && alert.type !== selectedType) return false;
    return true;
  });

  return (
    <div className="space-y-6 h-full overflow-y-auto pr-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <AlertTriangle className="h-8 w-8 text-red-500 mr-3" />
            Alert Management
          </h1>
          <p className="text-gray-600 mt-1">Monitor system alerts and anomalies in real-time</p>
        </div>
        
        <div className="flex gap-2 mt-4 sm:mt-0">
          <button className="flex items-center px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors">
            <Settings className="h-4 w-4 mr-2" />
            Alert Settings
          </button>
          <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </button>
        </div>
      </div>

      {/* Alert Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        {alertStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className={`${stat.bgColor} rounded-lg p-6 border`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                </div>
                <Icon className={`h-8 w-8 ${stat.color}`} />
              </div>
            </div>
          );
        })}
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
      >
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {severityOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {typeOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
          
          <div className="ml-auto text-sm text-gray-500">
            {filteredAlerts.length} of {alerts.length} alerts
          </div>
        </div>
      </motion.div>

      {/* Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.map((alert, index) => {
          const ParameterIcon = getParameterIcon(alert.parameter);
          
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
                      {alert.severity.toUpperCase()}
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(alert.status)}`}>
                      {alert.status.replace('_', ' ').toUpperCase()}
                    </div>
                    <span className="text-sm text-gray-500">Float {alert.floatId}</span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{alert.title}</h3>
                  <p className="text-gray-600 mb-3">{alert.description}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center text-gray-500">
                      <MapPin className="h-4 w-4 mr-1" />
                      {alert.location}
                    </div>
                    <div className="flex items-center text-gray-500">
                      <ParameterIcon className="h-4 w-4 mr-1" />
                      {alert.parameter}: {alert.value}
                    </div>
                    <div className="flex items-center text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      {alert.timestamp}
                    </div>
                  </div>
                  
                  {alert.threshold && (
                    <div className="mt-2 text-sm text-gray-500">
                      <span className="font-medium">Threshold:</span> {alert.threshold}
                    </div>
                  )}
                </div>
                
                <div className="flex flex-col space-y-2 ml-4">
                  <button className="px-3 py-1 bg-primary-500 text-white text-sm rounded-lg hover:bg-primary-600 transition-colors">
                    Investigate
                  </button>
                  {alert.status === 'active' && (
                    <button className="px-3 py-1 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors">
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredAlerts.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center"
        >
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Alerts Found</h3>
          <p className="text-gray-600">All systems are operating normally with the current filters.</p>
        </motion.div>
      )}
    </div>
  );
};
