import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import { useAuth } from '../../auth';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({});
  useEffect(() => { api.get('/auth/me').then(r=>setF(r.data)); }, []);

  const ch = e => setF({ ...f, [e.target.name]: e.target.value });

  async function save() {
    await api.put('/auth/me', f);
    const r = await api.get('/auth/me');
    setUser(r.data);
    toast.success('Profile updated');
  }

  return (
    <DashboardLayout title="My Profile" navItems={[
      {to:`/${user.role}`, label:'Dashboard'},
      {to:`/${user.role}/profile`, label:'Profile'}
    ]}>
      <div className="card grid sm:grid-cols-2 gap-3 max-w-2xl">
        <div className="sm:col-span-2">
          <p className="text-xs text-gray-500">Role</p>
          <p className="font-semibold capitalize">{user.role}</p>
        </div>
        <div><label className="label">Full Name</label>
          <input name="full_name" className="input" value={f.full_name||''} onChange={ch}/></div>
        <div><label className="label">Email (read-only)</label>
          <input className="input bg-gray-50" value={f.email||''} readOnly/></div>
        <div><label className="label">Phone</label>
          <input name="phone" className="input" value={f.phone||''} onChange={ch}/></div>
        <div><label className="label">Location</label>
          <input name="location" className="input" value={f.location||''} onChange={ch}/></div>
        <div><label className="label">Town / City</label>
          <input name="town" className="input" value={f.town||''} onChange={ch}/></div>
        <div><label className="label">Region</label>
          <input name="region" className="input" value={f.region||''} onChange={ch}/></div>
        <div><label className="label">Country</label>
          <input name="country" className="input" value={f.country||''} onChange={ch}/></div>
        <div><label className="label">Latitude (optional)</label>
          <input name="latitude" className="input" value={f.latitude||''} onChange={ch}/></div>
        <div><label className="label">Longitude (optional)</label>
          <input name="longitude" className="input" value={f.longitude||''} onChange={ch}/></div>
        <div className="sm:col-span-2">
          <button onClick={save} className="btn-primary">Save Changes</button>
        </div>
      </div>
    </DashboardLayout>
  );
}