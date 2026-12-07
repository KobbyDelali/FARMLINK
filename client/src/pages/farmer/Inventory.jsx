import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';

export default function Inventory() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/products/mine').then(async r => {
      const withInv = await Promise.all(r.data.map(async p => {
        const res = await api.get(`/products/${p.id}`);
        return { ...p, ...res.data };
      }));
      setItems(withInv);
    });
  }, []);

  return (
    <DashboardLayout navItems={[{to:'/farmer',label:'Overview'},{to:'/farmer/inventory',label:'Inventory'}]} title="Inventory">
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b">
            <th className="py-2">Product</th><th>Unit</th><th>Available</th><th>Price</th><th>Status</th>
          </tr></thead>
          <tbody>
            {items.map(p => (
              <tr key={p.id} className="border-b">
                <td className="py-2 flex items-center gap-2">
                  <img src={p.image_url} className="w-8 h-8 rounded object-cover" />
                  {p.name}
                </td>
                <td>{p.unit}</td>
                <td>{p.quantity_available}</td>
                <td>GH₵ {p.price_per_unit}</td>
                <td className="capitalize text-xs">{p.status.replace('_',' ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}