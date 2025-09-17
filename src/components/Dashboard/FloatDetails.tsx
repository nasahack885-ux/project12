import React from 'react';
import { MapPin, Calendar, Activity, Droplets } from 'lucide-react';
import { ArgoFloat } from '../../types/argo';
import { format } from 'date-fns';

interface FloatDetailsProps {
  float: ArgoFloat;
}

export const FloatDetails: React.FC<FloatDetailsProps> = ({ float }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div className="flex items-start space-x-2">
          <Activity className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-gray-500">Status</p>
            <p className={`font-medium capitalize ${
              float.status === 'active' ? 'text-green-600' : 'text-red-600'
            }`}>
              {float.status}
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <Calendar className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-gray-500">Last Update</p>
            <p className="font-medium text-gray-800">
              {format(new Date(float.lastUpdate), 'MMM dd, yyyy')}
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-gray-500">Position</p>
            <p className="font-medium text-gray-800">
              {float.latitude.toFixed(2)}°, {float.longitude.toFixed(2)}°
            </p>
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <Droplets className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-gray-500">BGC Sensor</p>
            <p className={`font-medium ${float.hasBGC ? 'text-primary-600' : 'text-gray-500'}`}>
              {float.hasBGC ? 'Available' : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
