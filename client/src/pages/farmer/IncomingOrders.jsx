import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { MessageSquare, Phone, MapPin } from 'lucide-react';

const nav = [
  { to:'/farmer', label:'Overview' },
  { to:'/farmer/orders', label:'Incoming Orders' },
  { to:'/farmer/messages', label:'Messages' },
];

const STATUSES = ['pending','accepted','ready','delivered','cancelled'];

export default function IncomingOrders() {
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();
  
  const load = () => api.get('/orders/incoming').then(r => setOrders(r.data));
  useEffect(() => { load(); }, []);

  async function update(orderId, status) {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      toast.success(`Order marked as ${status}`); 
      load();
    } catch (e) { 
      toast.error(e.response?.data?.error || 'Failed to update order'); 
    }
  }

  function messageBuyer(buyerId) {
    // Navigate to messages page and automatically open chat with this buyer
    navigate(`/farmer/messages?to=${buyerId}`);
  }

  return (
    <DashboardLayout navItems={nav} title="Incoming Orders">
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b text-gray-500">
              <th className="py-3 px-2">Order</th>
              <th className="px-2">Buyer Details</th>
              <th className="px-2">Product</th>
              <th className="px-2">Qty & Total</th>
              <th className="px-2">Status</th>
              <th className="px-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.item_id} className="border-b hover:bg-cream/50 transition-colors">
                
                {/* Order ID */}
                <td className="py-4 px-2 font-medium">#{o.order_id}</td>
                
                {/* Buyer Details */}
                <td className="px-2 py-2">
                  <p className="font-semibold text-charcoal">{o.buyer_name}</p>
                  <p className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                    <Phone size={12}/> {o.buyer_phone || 'No phone'}
                  </p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                    <MapPin size={12}/> {o.buyer_location || 'No location'}
                  </p>
                </td>
                
                {/* Product */}
                <td className="px-2">
                  <p className="font-medium">{o.product_name}</p>
                  <p className="text-xs text-gray-500">{o.delivery_option === 'delivery' ? 'Delivery' : 'Pickup'}</p>
                </td>
                
                {/* Quantity & Total */}
                <td className="px-2">
                  <p className="font-semibold">{o.quantity} units</p>
                  <p className="text-xs text-gray-500">GH₵ {(o.quantity * o.unit_price).toFixed(2)}</p>
                </td>
                
                {/* Status Dropdown */}
                <td className="px-2">
                  <select 
                    className="input !py-1 !px-2 text-xs font-semibold uppercase" 
                    value={o.status}
                    onChange={e => update(o.order_id, e.target.value)}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                
                {/* Message Button */}
                <td className="px-2">
                  <button 
                    onClick={() => messageBuyer(o.buyer_id)}
                    className="btn-outline text-xs !py-1.5 flex items-center gap-1"
                  >
                    <MessageSquare size={14} /> Message Buyer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {!orders.length && (
          <div className="text-center py-10">
            <p className="text-gray-500">No incoming orders yet.</p>
            <p className="text-xs text-gray-400 mt-1">Orders placed by buyers will appear here.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}