import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  useEffect(() => { api.get('/orders/mine').then(r=>setOrders(r.data)); }, []);

  return (
    <DashboardLayout title="My Orders" navItems={[{to:'/buyer',label:'Browse'},{to:'/buyer/orders',label:'My Orders'}]}>
      <div className="space-y-4">
        {orders.map(o => (
          <div key={o.id} className="card">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="font-bold">Order #{o.id} {o.is_preorder && <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded ml-2">PRE-ORDER</span>}</p>
                <p className="text-xs text-gray-500">{new Date(o.created_at).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-forest">GH₵ {Number(o.total_amount).toFixed(2)}</p>
                <p className="text-xs capitalize text-gray-500">{o.status}</p>
              </div>
            </div>
            {o.items?.map(it => (
              <div key={it.id} className="flex items-center gap-3 py-2 border-t">
                <img src={it.image_url} className="w-10 h-10 rounded object-cover"/>
                <div className="flex-1">
                  <p className="text-sm font-medium">{it.product_name}</p>
                  <p className="text-xs text-gray-500">by {it.farmer_name}</p>
                </div>
                <p className="text-sm">{it.quantity} × GH₵{it.unit_price}</p>
              </div>
            ))}
          </div>
        ))}
        {!orders.length && <p className="text-gray-500">No orders yet.</p>}
      </div>
    </DashboardLayout>
  );
}