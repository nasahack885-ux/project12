import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { ArgoFloat, ArgoProfile } from '../../types/argo';
import { FloatDetails } from './FloatDetails';
import { ProfileChart } from '../Charts/ProfileChart';
import { TSChart } from '../Charts/TSChart';

interface FloatDetailsPaneProps {
  float: ArgoFloat;
  profile: ArgoProfile | null;
  loadingProfile: boolean;
  onClose: () => void;
}

export const FloatDetailsPane: React.FC<FloatDetailsPaneProps> = ({
  float,
  profile,
  loadingProfile,
  onClose,
}) => {
  return (
    <motion.div
      initial={{ x: '100%', opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex flex-col max-h-[664px]"
    >
      <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
        <h2 className="text-lg font-bold text-gray-900">Float {float.wmo}</h2>
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      <div className="p-4 overflow-y-auto space-y-4">
        <FloatDetails float={float} />
        
        {loadingProfile && (
          <div className="bg-white rounded-lg p-6 text-center">
            <p className="text-gray-500 animate-pulse">Loading profile data...</p>
          </div>
        )}

        {profile && (
          <div className="space-y-4">
            <ProfileChart profile={profile} parameter="temperature" />
            <ProfileChart profile={profile} parameter="salinity" />
            {profile.oxygens && profile.oxygens.length > 0 && (
              <ProfileChart profile={profile} parameter="oxygen" />
            )}
            <TSChart profile={profile} />
          </div>
        )}

        {!loadingProfile && !profile && (
           <div className="bg-white rounded-lg p-6 text-center">
            <p className="text-gray-500">No profile data available for this float.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
