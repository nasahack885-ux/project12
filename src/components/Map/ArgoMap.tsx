import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { ArgoFloat } from '../../types/argo';
import 'leaflet/dist/leaflet.css';

// Fix for default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const createFloatIcon = (status: string, hasBGC: boolean) => {
  const color = status === 'active' ? (hasBGC ? '#10b981' : '#3b82f6') : '#ef4444';
  return L.divIcon({
    html: `<div style="background-color: ${color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
    className: 'custom-float-marker',
    iconSize: [12, 12],
    iconAnchor: [6, 6]
  });
};

interface ArgoMapProps {
  floats: ArgoFloat[];
  loading: boolean;
  onFloatSelect: (float: ArgoFloat) => void;
}

export const ArgoMap: React.FC<ArgoMapProps> = ({ floats, loading, onFloatSelect }) => {
  // Filter out floats with invalid coordinates
  const validFloats = floats.filter(float => 
    typeof float.latitude === 'number' && 
    typeof float.longitude === 'number' &&
    !isNaN(float.latitude) && 
    !isNaN(float.longitude) &&
    float.latitude >= -90 && 
    float.latitude <= 90 &&
    float.longitude >= -180 && 
    float.longitude <= 180
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-full">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">ARGO Float Locations</h3>
        <p className="text-sm text-gray-500">{validFloats.length} floats displayed</p>
      </div>
      
      <div className="h-[600px] relative">
        {loading && (
          <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10">
            <p className="text-gray-500 animate-pulse">Loading map data...</p>
          </div>
        )}
        <MapContainer
          center={[20, 50]}
          zoom={3}
          style={{ height: '100%', width: '100%' }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {validFloats.map((float) => (
            <Marker
              key={float.id}
              position={[float.latitude, float.longitude]}
              icon={createFloatIcon(float.status, float.hasBGC)}
              eventHandlers={{
                click: () => onFloatSelect(float)
              }}
            >
              <Popup>
                <div className="p-1">
                  <h4 className="font-semibold">Float {float.wmo}</h4>
                  <p className="text-sm text-gray-600">Status: {float.status}</p>
                  <p className="text-sm text-gray-600">
                    BGC: {float.hasBGC ? 'Yes' : 'No'}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
};
