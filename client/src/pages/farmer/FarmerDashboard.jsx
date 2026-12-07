import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import StatCard from '../../components/StatCard';
import { LayoutDashboard, Sprout, PlusCircle, List, Calendar, ShoppingBag, Boxes, CloudRain, AlertTriangle, MessageSquare, Bell, BarChart3, User, Settings } from 'lucide-react';
import { api } from '../../api';
import { Link } from 'react-router-dom';

const nav = [
  { to: '/farmer', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/farmer/add-produce', label: 'Add Produce', icon: PlusCircle },
  { to: '/farmer/listings', label: 'My Listings', icon: List },
  { to: '/farmer/orders', label: 'Incoming Orders', icon: ShoppingBag },
  { to: '/farmer/inventory', label: 'Inventory', icon: Boxes },
  { to: '/farmer/weather', label: 'Weather Forecast', icon: CloudRain },
  { to: '/farmer/alerts', label: 'Weather Alerts', icon: AlertTriangle },
  { to: '/farmer/messages', label: 'Messages', icon: MessageSquare },
  { to: '/farmer/notifications', label: 'Notifications', icon: Bell },
  { to: '/farmer/profile', label: 'Profile', icon: User },
];

export default function FarmerDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    api.get('/products/mine').then(r => setProducts(r.data));
    api.get('/orders/incoming').then(r => setOrders(r.data));
    api.get('/alerts').then(r => setAlerts(r.data));
    api.post('/alerts/run').catch(()=>{});
  }, []);

  const active = products.filter(p => ['available_now','preorder','available_soon'].includes(p.status)).length;
  const pending = orders.filter(o => o.status === 'pending').length;
  const completed = orders.filter(o => o.status === 'delivered').length;
  const revenue = orders.filter(o => o.status === 'delivered').reduce((s,o)=>s+Number(o.quantity)*Number(o.unit_price),0);
  const unreadAlerts = alerts.filter(a => !a.is_read).length;

  return (
    <DashboardLayout navItems={nav} title="Farmer Overview">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Listings" value={products.length} icon={Sprout} />
        <StatCard label="Active Listings" value={active} icon={List} />
        <StatCard label="Pending Orders" value={pending} icon={ShoppingBag} color="text-golden" />
        <StatCard label="Completed" value={completed} icon={ShoppingBag} />
        <StatCard label="Total Sales" value={`GH₵ ${revenue.toFixed(2)}`} icon={BarChart3} />
        <StatCard label="Unread Alerts" value={unreadAlerts} icon={AlertTriangle} color="text-red-600" />
        <StatCard label="Total Orders" value={orders.length} icon={ShoppingBag} />
        <StatCard label="Expected Harvests" value={products.filter(p => p.expected_harvest_date).length} icon={Calendar} />
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-8">
        <div className="card">
          <h3 className="font-bold mb-3">Recent Orders</h3>
          {orders.slice(0,5).map(o => (
            <div key={o.item_id} className="flex justify-between py-2 border-b last:border-0 text-sm">
              <div>
                <p className="font-medium">{o.product_name}</p>
                <p className="text-xs text-gray-500">by {o.buyer_name}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">GH₵ {(o.quantity * o.unit_price).toFixed(2)}</p>
                <p className="text-xs capitalize text-fresh">{o.status}</p>
              </div>
            </div>
          ))}
          {!orders.length && <p className="text-sm text-gray-500">No orders yet.</p>}
          <Link to="/farmer/orders" className="text-forest text-sm font-medium mt-3 inline-block">View all →</Link>
        </div>

        <div className="card">
          <h3 className="font-bold mb-3">Weather Alerts</h3>
          {alerts.slice(0,4).map(a => (
            <div key={a.id} className="py-2 border-b last:border-0">
              <div className="flex justify-between">
                <p className="font-medium text-sm">{a.crop_name} — {a.alert_type}</p>
                <span className={`text-xs px-2 py-0.5 rounded ${a.priority==='high'?'bg-red-100 text-red-700':'bg-yellow-100 text-yellow-700'}`}>{a.priority}</span>
              </div>
              <p className="text-xs text-gray-600 mt-1">{a.recommended_action}</p>
            </div>
          ))}
          {!alerts.length && <p className="text-sm text-gray-500">No alerts.</p>}
          <Link to="/farmer/alerts" className="text-forest text-sm font-medium mt-3 inline-block">View alerts →</Link>
        </div>
      </div>
    </DashboardLayout>
  );
}