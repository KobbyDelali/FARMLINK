import { useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';

export default function Cart() {
  const nav = useNavigate();
  const [cart, setCart] = useState(JSON.parse(localStorage.getItem('farmlink_cart')||'[]'));
  const [delivery, setDelivery] = useState('pickup');
  const [loading, setLoading] = useState(false);

  const persist = c => { localStorage.setItem('farmlink_cart', JSON.stringify(c)); setCart(c); };

  function updateQty(i, q) {
    const c = [...cart]; c[i].quantity = Math.max(1, Number(q)); persist(c);
  }
  function remove(i) {
    const c = cart.filter((_,x)=>x!==i); persist(c);
  }
  const total = cart.reduce((s,i)=>s+i.price*i.quantity,0);

  async function checkout() {
    if (!cart.length) return;
    setLoading(true);
    try {
      await api.post('/orders', {
        items: cart.map(c=>({ product_id: c.product_id, quantity: c.quantity })),
        delivery_option: delivery
      });
      toast.success('Order placed!');
      persist([]);
      nav('/buyer/orders');
    } catch (e) { toast.error(e.response?.data?.error || 'Order failed'); }
    finally { setLoading(false); }
  }

  return (
    <DashboardLayout title="Shopping Cart" navItems={[{to:'/buyer',label:'Browse'},{to:'/buyer/cart',label:'Cart'}]}>
      {!cart.length ? <p className="text-gray-500">Your cart is empty.</p> : (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-3">
            {cart.map((c,i) => (
              <div key={i} className="card flex items-center gap-3">
                <img src={c.image} className="w-16 h-16 rounded object-cover" />
                <div className="flex-1">
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-sm text-gray-500">GH₵ {c.price} / unit</p>
                </div>
                <input type="number" min="1" className="input w-20" value={c.quantity}
                  onChange={e=>updateQty(i, e.target.value)} />
                <p className="font-semibold w-24 text-right">GH₵ {(c.price*c.quantity).toFixed(2)}</p>
                <button onClick={()=>remove(i)} className="text-red-500"><Trash2 size={16}/></button>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 className="font-bold mb-3">Order Summary</h3>
            <div className="flex justify-between text-sm py-1"><span>Subtotal</span><span>GH₵ {total.toFixed(2)}</span></div>
            <div className="my-3">
              <label className="label">Delivery Option</label>
              <select className="input" value={delivery} onChange={e=>setDelivery(e.target.value)}>
                <option value="pickup">Pickup</option>
                <option value="delivery">Delivery</option>
              </select>
            </div>
            <button onClick={checkout} disabled={loading} className="btn-primary w-full">
              {loading?'Processing…':'Place Order'}
            </button>
            <p className="text-xs text-gray-500 mt-3">Payments are processed via Paystack in production.</p>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}