import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import { useAuth } from '../../auth';
import toast from 'react-hot-toast';

export default function Notifications() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState([]);
  const load = () => api.get('/notifications').then(r=>setNotifs(r.data));
  useEffect(() => { load(); }, []);

  async function markRead(id) { await api.patch(`/notifications/${id}/read`); load(); }
  async function markAll() { await api.patch('/notifications/read-all'); toast.success('All marked read'); load(); }

  return (
    <DashboardLayout title="Notifications" navItems={[
      {to:`/${user.role}`, label:'Dashboard'},
      {to:`/${user.role}/notifications`, label:'Notifications'}
    ]}>
      <div className="flex justify-end mb-3">
        <button onClick={markAll} className="btn-outline text-sm">Mark all read</button>
      </div>
      <div className="space-y-2">
        {notifs.map(n => (
          <div key={n.id} className={`card ${!n.is_read?'border-l-4 border-forest':''}`}>
            <div className="flex justify-between items-start gap-3">
              <div>
                <p className="text-xs text-forest font-semibold uppercase">{n.category}</p>
                <p className="font-medium mt-1">{n.title}</p>
                <p className="text-sm text-gray-600">{n.body}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
              </div>
              {!n.is_read && (
                <button onClick={()=>markRead(n.id)} className="text-xs text-forest">Mark read</button>
              )}
            </div>
          </div>
        ))}
        {!notifs.length && <p className="text-gray-500 text-sm">No notifications.</p>}
      </div>
    </DashboardLayout>
  );
}