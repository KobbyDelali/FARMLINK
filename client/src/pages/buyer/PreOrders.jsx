import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';

export default function PreOrders() {
  const [list, setList] = useState([]);
  useEffect(() => { api.get('/orders/mine').then(r => setList(r.data.filter(o => o.is_preorder))); }, []);
  return (
    <DashboardLayout title="My Pre-Orders" navItems={[{to:'/buyer',label:'Browse'},{to:'/buyer/preorders',label:'Pre-Orders'}]}>
      <div className="space-y-3">
        {list.map(o => (
          <div key={o.id} className="card">
            <p className="font-bold">Pre-Order #{o.id}</p>
            <p className="text-sm text-gray-500">Total: GH₵ {o.total_amount} • {o.status}</p>
            {o.items?.map(it => <p key={it.id} className="text-sm mt-1">{it.quantity} × {it.product_name}</p>)}
          </div>
        ))}
        {!list.length && <p className="text-gray-500">No pre-orders.</p>}
      </div>
    </DashboardLayout>
  );
}