import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import toast from 'react-hot-toast';

export default function WeatherAlerts() {
  const [alerts, setAlerts] = useState([]);
  const load = () => api.get('/alerts').then(r => setAlerts(r.data));
  useEffect(() => {
    load();
    api.post('/alerts/run').then(load).catch(()=>{});
  }, []);

  async function markRead(id) {
    await api.patch(`/alerts/${id}/read`);
    toast.success('Marked read'); load();
  }

  const colors = {
    critical:'bg-red-100 text-red-800',
    high:'bg-orange-100 text-orange-800',
    medium:'bg-yellow-100 text-yellow-800',
    low:'bg-green-100 text-green-800'
  };

  return (
    <DashboardLayout navItems={[{to:'/farmer',label:'Overview'},{to:'/farmer/alerts',label:'Alerts'}]} title="Weather Alerts">
      <div className="space-y-3">
        {alerts.map(a => (
          <div key={a.id} className={`card ${!a.is_read?'border-l-4 border-forest':''}`}>
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${colors[a.priority]}`}>{a.priority}</span>
                  <span className="text-xs text-gray-500">{a.alert_type}</span>
                </div>
                <h3 className="font-semibold mt-1">{a.crop_name}</h3>
                <p className="text-sm text-gray-600 mt-1">{a.weather_condition} — {a.forecast_date}</p>
                <p className="text-sm mt-2">{a.recommended_action}</p>
              </div>
              {!a.is_read && (
                <button onClick={()=>markRead(a.id)} className="btn-outline text-xs !py-1">Mark read</button>
              )}
            </div>
          </div>
        ))}
        {!alerts.length && <p className="text-gray-500 text-sm">No alerts yet.</p>}
      </div>
    </DashboardLayout>
  );
}