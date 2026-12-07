import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import { Users, Sprout, ShoppingBag, DollarSign, List } from 'lucide-react';
import { api } from '../../api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const nav = [
  { to:'/admin', label:'Dashboard', end:true },
  { to:'/admin/users', label:'Manage Users' },
  { to:'/admin/orders', label:'Manage Orders' },
];

const COLORS = ['#166534','#22C55E','#EAB308','#84CC16','#F59E0B','#3B82F6','#8B5CF6'];

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [analytics, setAnalytics] = useState({});
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/admin/stats').then(r=>setStats(r.data));
    api.get('/admin/analytics').then(r=>setAnalytics(r.data));
    api.get('/admin/users').then(r=>setUsers(r.data));
    api.get('/admin/orders').then(r=>setOrders(r.data));
  }, []);

  async function toggleUser(u) {
    await api.patch(`/admin/users/${u.id}/active`, { active: !u.is_active });
    setUsers(users.map(x => x.id===u.id ? { ...x, is_active: !x.is_active } : x));
  }

  return (
    <DashboardLayout navItems={nav} title="Admin Dashboard">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={stats.users||0} icon={Users} />
        <StatCard label="Farmers" value={stats.farmers||0} icon={Sprout} />
        <StatCard label="Buyers" value={stats.buyers||0} icon={Users} />
        <StatCard label="Products" value={stats.products||0} icon={List} />
        <StatCard label="Total Orders" value={stats.orders||0} icon={ShoppingBag} />
        <StatCard label="Pending" value={stats.pending||0} icon={ShoppingBag} color="text-golden" />
        <StatCard label="Completed" value={stats.completed||0} icon={ShoppingBag} />
        <StatCard label="Revenue" value={`GH₵ ${Number(stats.revenue||0).toFixed(2)}`} icon={DollarSign} />
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <div className="card">
          <h3 className="font-bold mb-3">User Registrations (30 days)</h3>
          <div style={{height:260}}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={(analytics.registrations||[]).slice().reverse()}>
                <XAxis dataKey="d" tick={{fontSize:10}}/>
                <YAxis tick={{fontSize:10}}/>
                <Tooltip/>
                <Line type="monotone" dataKey="c" stroke="#166534" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-bold mb-3">Products by Category</h3>
          <div style={{height:260}}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={analytics.categories||[]} dataKey="c" nameKey="category" outerRadius={90} label>
                  {(analytics.categories||[]).map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
                <Tooltip/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card md:col-span-2">
          <h3 className="font-bold mb-3">Monthly Revenue</h3>
          <div style={{height:260}}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(analytics.revenue||[]).slice().reverse()}>
                <XAxis dataKey="m" tick={{fontSize:10}}/>
                <YAxis tick={{fontSize:10}}/>
                <Tooltip/>
                <Bar dataKey="v" fill="#22C55E" radius={[6,6,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card mt-8 overflow-x-auto">
        <h3 className="font-bold mb-3">Recent Users</h3>
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b">
            <th className="py-2">Name</th><th>Email</th><th>Role</th><th>Location</th><th>Status</th><th></th>
          </tr></thead>
          <tbody>
            {users.slice(0,15).map(u=>(
              <tr key={u.id} className="border-b">
                <td className="py-2">{u.full_name}</td>
                <td>{u.email}</td>
                <td className="capitalize">{u.role}</td>
                <td>{u.location||'—'}</td>
                <td>
                  <span className={`text-xs px-2 py-0.5 rounded ${u.is_active?'bg-green-100 text-green-700':'bg-red-100 text-red-700'}`}>
                    {u.is_active?'Active':'Inactive'}
                  </span>
                </td>
                <td>
                  {u.role!=='admin' && (
                    <button onClick={()=>toggleUser(u)} className="text-xs text-forest">
                      {u.is_active?'Deactivate':'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card mt-8 overflow-x-auto">
        <h3 className="font-bold mb-3">Recent Orders</h3>
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b">
            <th className="py-2">Order</th><th>Buyer</th><th>Total</th><th>Status</th><th>Date</th>
          </tr></thead>
          <tbody>
            {orders.slice(0,15).map(o=>(
              <tr key={o.id} className="border-b">
                <td className="py-2">#{o.id}</td>
                <td>{o.buyer_name}</td>
                <td>GH₵ {Number(o.total_amount).toFixed(2)}</td>
                <td className="capitalize">{o.status}</td>
                <td>{new Date(o.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}