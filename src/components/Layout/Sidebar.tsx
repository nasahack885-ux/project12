import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  AlertTriangle, 
  FileText, 
  Activity, 
  Droplets, 
  Thermometer,
  TrendingUp,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { motion } from 'framer-motion';

interface SidebarProps {
  isOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const location = useLocation();
  
  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Chat', href: '/chat', icon: MessageSquare },
    { name: 'Analysis', href: '/analysis', icon: TrendingUp },
    { name: 'Alerts', href: '/alerts', icon: AlertTriangle },
    { name: 'Reports', href: '/reports', icon: FileText },
  ];

  const quickStats = [
    { label: 'Active Floats', value: '2,847', icon: Activity, color: 'text-green-600' },
    { label: 'BGC Sensors', value: '891', icon: Droplets, color: 'text-primary-600' },
    { label: 'Profiles Today', value: '156', icon: Thermometer, color: 'text-orange-600' },
  ];

  const recentActivity = [
    { id: 1, float: '1901747', action: 'New profile', time: '2 min ago', status: 'success' },
    { id: 2, float: '2902886', action: 'Status update', time: '5 min ago', status: 'info' },
    { id: 3, float: '4902345', action: 'BGC data', time: '12 min ago', status: 'warning' },
  ];

  return (
    <motion.div
      initial={false}
      animate={{ width: isOpen ? 256 : 64 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-16 bottom-0 bg-white border-r border-gray-200 shadow-lg z-40 overflow-hidden"
    >
      <div className="h-full overflow-y-auto">
        {/* Navigation */}
        <div className="p-4">
          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all group ${
                    isActive
                      ? 'bg-primary-500 text-white shadow-lg'
                      : 'text-gray-600 hover:bg-primary-50 hover:text-primary-700'
                  }`}
                >
                  <Icon className={`h-5 w-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-primary-500'}`} />
                  <motion.span
                    initial={false}
                    animate={{ 
                      opacity: isOpen ? 1 : 0,
                      x: isOpen ? 0 : -10
                    }}
                    transition={{ duration: 0.2 }}
                    className="ml-3 whitespace-nowrap"
                  >
                    {item.name}
                  </motion.span>
                  {isActive && isOpen && (
                    <ChevronRight className="h-4 w-4 ml-auto text-white" />
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Quick Stats - Only show when sidebar is open */}
        <motion.div
          initial={false}
          animate={{ 
            opacity: isOpen ? 1 : 0,
            height: isOpen ? 'auto' : 0
          }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          {isOpen && (
            <div className="mx-4 mb-4">
              <div className="bg-gradient-to-br from-primary-50 to-blue-50 rounded-lg p-4 border border-primary-100">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick Stats</h3>
                <div className="space-y-3">
                  {quickStats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Icon className={`h-4 w-4 ${stat.color}`} />
                          <span className="text-sm text-gray-600">{stat.label}</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-800">{stat.value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Recent Activity - Only show when sidebar is open */}
        <motion.div
          initial={false}
          animate={{ 
            opacity: isOpen ? 1 : 0,
            height: isOpen ? 'auto' : 0
          }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="overflow-hidden"
        >
          {isOpen && (
            <div className="mx-4 mb-4">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Recent Activity
              </h3>
              <div className="space-y-2">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">Float {activity.float}</p>
                        <p className="text-xs text-gray-600">{activity.action}</p>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-xs text-gray-500">{activity.time}</span>
                        <div className={`w-2 h-2 rounded-full mt-1 ${
                          activity.status === 'success' ? 'bg-green-500' :
                          activity.status === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                        }`}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Footer - Always show but adapt to sidebar state */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
          <motion.div
            initial={false}
            animate={{ opacity: isOpen ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="text-center"
          >
            {isOpen ? (
              <div>
                <p className="text-xs text-gray-500">FloatChat v1.2</p>
                <p className="text-xs text-gray-400">AI Assistant Enabled</p>
              </div>
            ) : (
              <div className="w-8 h-8 bg-primary-500 rounded-full mx-auto flex items-center justify-center">
                <Activity className="h-4 w-4 text-white" />
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};
