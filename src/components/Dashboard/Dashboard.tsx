import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ArgoMap } from '../Map/ArgoMap';
import { StatCards } from './StatCards';
import { FloatDetailsPane } from './FloatDetailsPane';
import { ArgoFloat, ArgoProfile } from '../../types/argo';
import { mockApi } from '../../utils/mockApi';

export const Dashboard: React.FC = () => {
  const [floats, setFloats] = useState<ArgoFloat[]>([]);
  const [selectedFloat, setSelectedFloat] = useState<ArgoFloat | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<ArgoProfile | null>(null);
  const [loadingFloats, setLoadingFloats] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    const fetchFloats = async () => {
      setLoadingFloats(true);
      try {
        const { data, error } = await mockApi.getFloats();
        if (error) {
          console.error('Error fetching floats:', error);
        } else {
          setFloats(data);
        }
      } catch (error) {
        console.error('Error fetching floats:', error);
      }
      setLoadingFloats(false);
    };
    fetchFloats();
  }, []);

  const handleSelectFloat = async (float: ArgoFloat) => {
    // If the same float is selected, do nothing to avoid re-fetch
    if (selectedFloat?.id === float.id) return;

    setSelectedFloat(float);
    setSelectedProfile(null);
    setLoadingProfile(true);
    
    try {
      const { data, error } = await mockApi.getLatestProfile(float.id);

      if (error) {
        console.error('Error fetching profile:', error);
      } else if (data) {
        const profileData = data.argo_measurements[0];
        setSelectedProfile({
          ...data,
          pressures: profileData.pressures,
          temperatures: profileData.temperatures,
          salinities: profileData.salinities,
          oxygens: profileData.oxygens,
        } as ArgoProfile);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
    setLoadingProfile(false);
  };

  const handleCloseDetails = () => {
    setSelectedFloat(null);
    setSelectedProfile(null);
  };

  return (
    <div className="space-y-6">
      <StatCards />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`transition-all duration-300 ${selectedFloat ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <ArgoMap 
            floats={floats}
            loading={loadingFloats}
            onFloatSelect={handleSelectFloat}
          />
        </div>
        
        <AnimatePresence>
          {selectedFloat && (
            <div className="lg:col-span-1">
              <FloatDetailsPane
                float={selectedFloat}
                profile={selectedProfile}
                loadingProfile={loadingProfile}
                onClose={handleCloseDetails}
              />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
