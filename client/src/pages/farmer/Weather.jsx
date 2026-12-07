import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import { CloudRain, Sun, Wind, Droplets } from 'lucide-react';

export default function Weather() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    api.get('/weather').then(r=>setData(r.data)).catch(e=>setErr(e.response?.data?.error||'Unavailable'));
  }, []);

  return (
    <DashboardLayout navItems={[{to:'/farmer',label:'Overview'},{to:'/farmer/weather',label:'Weather'}]} title="Weather Forecast">
      {err && <div className="card text-red-600">{err}</div>}
      {data?.demo && <div className="card bg-yellow-50 text-yellow-800 text-sm mb-4">{data.message}</div>}
      {data && (
        <>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="card col-span-2">
              <p className="text-sm text-gray-500">Current Conditions</p>
              <div className="flex items-center gap-6 mt-2">
                <div>
                  <p className="text-5xl font-extrabold text-forest">{Math.round(data.current.temp)}°C</p>
                  <p className="capitalize text-gray-600">{data.current.condition}</p>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="flex items-center gap-2"><Droplets size={16}/> Humidity: {data.current.humidity}%</p>
                  <p className="flex items-center gap-2"><Wind size={16}/> Wind: {data.current.wind} m/s</p>
                </div>
              </div>
            </div>
            <div className="card text-center">
              {data.current.icon
                ? <img className="mx-auto" src={`https://openweathermap.org/img/wn/${data.current.icon}@2x.png`} alt=""/>
                : <Sun className="mx-auto text-golden" size={56}/>}
              <p className="text-sm text-gray-500 mt-2">Farm location weather</p>
            </div>
          </div>

          <div className="card mt-6">
            <h3 className="font-bold mb-3">5-Day Forecast</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {data.forecast.map((f,i) => (
                <div key={i} className="text-center bg-cream rounded-lg p-3">
                  <p className="text-xs text-gray-500">{f.date}</p>
                  {f.icon && <img className="mx-auto" src={`https://openweathermap.org/img/wn/${f.icon}.png`} alt=""/>}
                  <p className="font-bold">{Math.round(f.temp)}°C</p>
                  <p className="text-xs capitalize text-gray-600">{f.condition}</p>
                  {f.rain !== undefined && (
                    <p className="text-xs flex items-center justify-center gap-1 text-blue-600 mt-1">
                      <CloudRain size={12}/> {Math.round(f.rain)}%
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}