import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { ArgoFloat, ArgoProfile } from '../../types/argo';
import { FloatDetails } from './FloatDetails';
import { ProfileChart } from '../Charts/ProfileChart';
import { TSChart } from '../Charts/TSChart';

interface FloatDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  float: ArgoFloat;
  profile: ArgoProfile | null;
  loadingProfile: boolean;
}

export const FloatDetailsModal: React.FC<FloatDetailsModalProps> = ({
  isOpen,
  onClose,
  float,
  profile,
  loadingProfile,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="bg-gray-50 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 flex-shrink-0">
              <h2 className="text-xl font-bold text-gray-900">Float {float.wmo} Details</h2>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <FloatDetails float={float} />
              
              {loadingProfile && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
                  <p className="text-gray-500 animate-pulse">Loading profile data...</p>
                </div>
              )}

              {profile && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ProfileChart profile={profile} parameter="temperature" />
                  <ProfileChart profile={profile} parameter="salinity" />
                  {profile.oxygens && profile.oxygens.length > 0 && (
                    <ProfileChart profile={profile} parameter="oxygen" />
                  )}
                  <TSChart profile={profile} />
                </div>
              )}

              {!loadingProfile && !profile && (
                 <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-center">
                  <p className="text-gray-500">No profile data available for this float.</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
