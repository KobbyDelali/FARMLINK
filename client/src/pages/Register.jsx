import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Sprout, AlertCircle, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix default marker icons for Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Helper component to handle map clicks
function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <Marker position={position} />
  );
}

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [role, setRole] = useState('farmer');
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    full_name:'', email:'', phone:'', password:'', confirm:'',
    location:'', town:'', region:'', country:'Ghana',
    farm_name:'', farm_location:'', main_crops:'', farm_size:'',
    buyer_category:'wholesaler'
  });
  
  // Map state
  const [mapPosition, setMapPosition] = useState(null);
  const [loading, setLoading] = useState(false);

  const ch = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };

  const validate = () => {
    const newErrors = {};
    if (form.full_name.trim().length < 3) newErrors.full_name = 'Name must be at least 3 characters.';
    else if (!/^[a-zA-Z\s]+$/.test(form.full_name)) newErrors.full_name = 'Name can only contain letters.';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) newErrors.email = 'Enter a valid email address.';

    const phoneRegex = /^(?:\+233|0)\d{9}$/;
    if (!phoneRegex.test(form.phone)) newErrors.phone = 'Enter a valid Ghana number (e.g. 0244123456).';

    if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirm) newErrors.confirm = 'Passwords do not match.';

    if (role === 'farmer') {
      if (!form.farm_name.trim()) newErrors.farm_name = 'Farm name is required.';
      
      // NEW: Require map position for farmers
      if (!mapPosition) {
        newErrors.map = 'Please click on the map to pin your exact farm location.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  async function submit(e) {
    e.preventDefault();
    
    if (!validate()) {
      toast.error('Please pin your location.');
      return;
    }

    setLoading(true);
    try {
      // Include coordinates if they are a farmer
      const payload = { 
        ...form, 
        role,
        latitude: mapPosition ? mapPosition.lat : null,
        longitude: mapPosition ? mapPosition.lng : null
      };
      
      const u = await register(payload);
      toast.success('Account created successfully!');
      nav(u.role === 'farmer' ? '/farmer' : '/buyer');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  }

  const FieldError = ({ name }) => {
    if (!errors[name]) return null;
    return (
      <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
        <AlertCircle size={12} /> {errors[name]}
      </p>
    );
  };

  const inputClass = (name) => `input ${errors[name] ? 'border-red-500 focus:ring-red-500' : ''}`;

  return (
    <div className="min-h-screen bg-cream py-10 px-4">
      <div className="max-w-2xl mx-auto card">
        <div className="text-center mb-6">
          <div className="inline-flex bg-forest text-white p-3 rounded-xl mb-3"><Sprout size={24}/></div>
          <h1 className="text-2xl font-bold">Join FarmLink</h1>
          <p className="text-sm text-gray-500">Create your free account</p>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-5">
          {['farmer','buyer'].map(r => (
            <button key={r} type="button" onClick={()=>setRole(r)}
              className={`py-2 rounded-lg font-medium capitalize transition-colors ${role===r?'bg-forest text-white':'bg-cream text-charcoal hover:bg-gray-100'}`}>
              I'm a {r}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="grid sm:grid-cols-2 gap-x-4 gap-y-5">
          
          <div className="sm:col-span-2">
            <label className="label">Full Name</label>
            <input name="full_name" className={inputClass('full_name')} required value={form.full_name} onChange={ch} />
            <FieldError name="full_name" />
          </div>

          <div>
            <label className="label">Email</label>
            <input name="email" type="email" className={inputClass('email')} required value={form.email} onChange={ch} />
            <FieldError name="email" />
          </div>

          <div>
            <label className="label">Phone </label>
            <input name="phone" placeholder="e.g. 0244123456" className={inputClass('phone')} required value={form.phone} onChange={ch} />
            <FieldError name="phone" />
          </div>

          <div>
            <label className="label">Password</label>
            <input name="password" type="password" className={inputClass('password')} required value={form.password} onChange={ch} />
            <FieldError name="password" />
          </div>

          <div>
            <label className="label">Confirm Password</label>
            <input name="confirm" type="password" className={inputClass('confirm')} required value={form.confirm} onChange={ch} />
            <FieldError name="confirm" />
          </div>

          <div>
            <label className="label">Location</label>
            <input name="location" className="input" value={form.location} onChange={ch} />
          </div>
          <div>
            <label className="label">Town / City</label>
            <input name="town" className="input" value={form.town} onChange={ch} />
          </div>
          <div>
            <label className="label">Region</label>
            <input name="region" className="input" value={form.region} onChange={ch} />
          </div>
          <div>
            <label className="label">Country</label>
            <input name="country" className="input" defaultValue="Ghana" onChange={ch} />
          </div>

          {role === 'farmer' ? (
            <>
              <div className="sm:col-span-2 mt-2 text-sm font-semibold text-forest border-b pb-2">Farm Details</div>
              
              <div className="sm:col-span-2">
                <label className="label">Farm Name</label>
                <input name="farm_name" className={inputClass('farm_name')} value={form.farm_name} onChange={ch} />
                <FieldError name="farm_name" />
              </div>
              
              <div>
                <label className="label">Farm Location</label>
                <input name="farm_location" className="input" onChange={ch} />
              </div>
              <div>
                <label className="label">Main Crops</label>
                <input name="main_crops" className="input" placeholder="e.g. Maize, Tomatoes" onChange={ch} />
              </div>
              <div>
                <label className="label">Farm Size (optional)</label>
                <input name="farm_size" className="input" onChange={ch} />
              </div>

              {/* Map Picker - REQUIRED */}
              <div className="sm:col-span-2 mt-4">
                <label className="label flex items-center gap-2">
                  <MapPin size={16} className="text-forest"/> 
                  Pin your exact farm location <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-gray-500 mb-2">Click anywhere on the map to drop a pin. Buyers will use this to find you.</p>
                
                {/* Red border if map error exists */}
                <div className={`rounded-xl overflow-hidden border-2 ${errors.map ? 'border-red-500' : 'border-gray-300'}`} style={{height: '250px'}}>
                  <MapContainer 
                    center={[7.9465, -1.0232]} 
                    zoom={7} 
                    style={{height:'100%', width:'100%'}}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <LocationMarker position={mapPosition} setPosition={setMapPosition} />
                  </MapContainer>
                </div>
                
                <FieldError name="map" />
                
                {mapPosition && (
                  <p className="text-xs text-forest mt-2 font-medium">
                    ✓ Pin set at: {mapPosition.lat.toFixed(4)}, {mapPosition.lng.toFixed(4)}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="sm:col-span-2 mt-2 text-sm font-semibold text-forest border-b pb-2">Buyer Information</div>
              <div className="sm:col-span-2">
                <label className="label">Buyer Category</label>
                <select name="buyer_category" className="input" onChange={ch} value={form.buyer_category}>
                  <option value="wholesaler">Wholesaler</option>
                  <option value="retailer">Retailer / Vendor</option>
                  <option value="restaurant">Restaurant</option>
                  <option value="consumer">Individual Consumer</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </>
          )}

          <div className="sm:col-span-2 mt-4">
            <button className="btn-primary w-full py-3" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </div>
        </form>
        
        <p className="text-center text-sm mt-4 text-gray-600">
          Already have an account? <Link to="/login" className="text-forest font-semibold">Log in</Link>
        </p>
      </div>
    </div>
  );
}