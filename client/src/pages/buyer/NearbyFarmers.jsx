import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import L from 'leaflet';
import toast from 'react-hot-toast';
import { MessageSquare } from 'lucide-react';

// Fix default marker icons for Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const REGION_COORDS = {
  'greater accra': [5.6037, -0.1870], 'ashanti': [6.6885, -1.6244],
  'northern': [9.4008, -0.8393], 'western': [4.9016, -1.7831],
  'eastern': [6.1333, -0.5333], 'central': [5.5000, -1.0000],
  'volta': [6.6000, 0.4667], 'upper east': [10.7833, -0.8500],
  'upper west': [10.0667, -2.5000], 'bono': [7.3333, -2.3333],
  'ahafo': [7.0833, -2.4833], 'oti': [8.0500, 0.4000],
  'savannah': [9.1000, -1.8000], 'north east': [10.5167, -0.3667],
  'western north': [6.2000, -2.5000], 'bono east': [7.7500, -1.0500]
};

export default function NearbyFarmers() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/products/farmers/list')
      .then(res => {
        const processed = res.data.map(f => {
          let lat = f.lat;
          let lng = f.lng;
          
          // 1. If the farmer dropped a pin during registration, use EXACT coordinates
          if (!lat || !lng) {
            // 2. Fallback: Place near Region center
            const regionLower = (f.region || f.location || '').toLowerCase();
            const matchedRegion = Object.keys(REGION_COORDS).find(r => regionLower.includes(r));
            
            if (matchedRegion) {
              lat = REGION_COORDS[matchedRegion][0] + (Math.random() - 0.5) * 0.1;
              lng = REGION_COORDS[matchedRegion][1] + (Math.random() - 0.5) * 0.1;
            } else {
              // 3. Final Fallback: Center of Ghana
              lat = 7.9465; lng = -1.0232; 
            }
          }
          return { ...f, lat, lng };
        });
        setFarmers(processed);
      })
      .catch(() => toast.error('Failed to load farmers'))
      .finally(() => setLoading(false));
  }, []);

  function messageFarmer(farmerId) {
    navigate(`/buyer/messages?to=${farmerId}`);
  }

  return (
    <DashboardLayout title="Nearby Farmers" navItems={[
      {to:'/buyer',label:'Browse'},
      {to:'/buyer/nearby',label:'Nearby Farmers'},
      {to:'/buyer/messages',label:'Messages'}
    ]}>
      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading map...</div>
      ) : (
        <>
          <div className="card p-0 overflow-hidden rounded-xl border" style={{height:'65vh'}}>
            <MapContainer 
              center={[7.9465, -1.0232]} 
              zoom={7} 
              style={{height:'100%', width:'100%'}}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              
              {farmers.map(f => (
                <Marker key={f.id} position={[f.lat, f.lng]}>
                  <Popup>
                    <div className="text-center min-w-[150px]">
                      <h3 className="font-bold text-base m-0">{f.farm_name}</h3>
                      <p className="text-xs text-gray-500 mb-2">{f.name} • {f.location}</p>
                      <p className="text-xs mb-3 text-forest bg-cream p-1 rounded inline-block">Crops: {f.crops}</p>
                      
                      <button 
                        onClick={() => messageFarmer(f.id)}
                        className="btn-primary w-full text-xs !py-1.5 flex items-center justify-center gap-1"
                      >
                        <MessageSquare size={14} /> Message Farmer
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-3 mt-4">
            {farmers.map(f => (
              <div key={f.id} className="card flex flex-col justify-between">
                <div>
                  <p className="font-semibold text-charcoal">{f.farm_name}</p>
                  <p className="text-sm text-gray-500">{f.name}</p>
                  <p className="text-xs text-gray-400 mt-1">{f.location}</p>
                </div>
                <button 
                  onClick={() => messageFarmer(f.id)}
                  className="btn-outline mt-3 text-xs !py-1.5 w-full flex items-center justify-center gap-1"
                >
                  <MessageSquare size={14} /> Message
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}