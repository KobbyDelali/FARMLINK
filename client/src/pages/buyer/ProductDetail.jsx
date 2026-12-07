import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { MapPin, Calendar, ShoppingCart } from 'lucide-react';

export default function ProductDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [p, setP] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [delivery, setDelivery] = useState('pickup');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.get(`/products/${id}`)
      .then(r => setP(r.data))
      .catch(err => {
        console.error("Error fetching product:", err);
        toast.error('Failed to load product details');
      })
      .finally(() => setLoading(false));
  }, [id]);

  function addToCart() {
    if (!p) return;
    const cart = JSON.parse(localStorage.getItem('farmlink_cart') || '[]');
    const existing = cart.find(c => c.product_id === p.id);
    if (existing) existing.quantity = Number(existing.quantity) + Number(qty);
    else cart.push({ product_id: p.id, name: p.name, price: p.price_per_unit, quantity: Number(qty), image: p.image_url });
    localStorage.setItem('farmlink_cart', JSON.stringify(cart));
    toast.success('Added to cart');
  }

  async function preorder() {
    if (!p) return;
    try {
      await api.post('/orders', {
        items: [{ product_id: p.id, quantity: Number(qty) }],
        delivery_option: delivery,
        is_preorder: p.status === 'preorder' || p.status === 'available_soon'
      });
      toast.success('Order placed!');
      nav('/buyer/orders');
    } catch (e) { 
      toast.error(e.response?.data?.error || 'Failed to place order'); 
    }
  }

  const navItems = [
    { to:'/buyer', label:'Browse' },
    { to:'/buyer/nearby', label:'Nearby Farmers' },
    { to:'/buyer/cart', label:'Cart' },
    { to:'/buyer/orders', label:'My Orders' },
  ];

  if (loading) {
    return (
      <DashboardLayout title="Product Details" navItems={navItems}>
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-500 animate-pulse">Loading product details...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!p) {
    return (
      <DashboardLayout title="Product Not Found" navItems={navItems}>
        <div className="card text-center py-12">
          <h2 className="text-xl font-bold mb-2">Product not found</h2>
          <p className="text-gray-500 mb-6">This item may have been removed or sold out.</p>
          <Link to="/buyer" className="btn-primary">Back to Browse</Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Product Details" navItems={navItems}>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gray-100 rounded-xl overflow-hidden h-96">
          {p.image_url ? (
            <img src={p.image_url} alt={p.name} className="w-full h-full object-cover"/>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">No image available</div>
          )}
        </div>
        
        <div>
          <h1 className="text-3xl font-bold">{p.name}</h1>
          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
            <MapPin size={14}/> {p.farm_location || 'Ghana'}
          </p>
          
          <p className="text-2xl font-extrabold text-forest mt-4">
            GH₵ {Number(p.price_per_unit).toFixed(2)} 
            <span className="text-sm text-gray-500 font-normal"> / {p.unit}</span>
          </p>
          
          <p className="text-sm mt-2">Available: <b>{p.quantity_available}</b> {p.unit}</p>
          
          {p.expected_harvest_date && (
            <p className="text-sm flex items-center gap-1 mt-1 text-gray-600">
              <Calendar size={14}/> Expected Harvest: {p.expected_harvest_date}
            </p>
          )}
          
          <p className="mt-4 text-gray-700 leading-relaxed">{p.description || 'No description provided.'}</p>
          
          <div className="mt-6 border-t pt-4">
            <p className="text-sm font-semibold mb-1">Sold by</p>
            <p className="text-sm">{p.farmer_name} • {p.farmer_phone || 'Phone not provided'}</p>
          </div>

          <div className="mt-6 flex gap-4 items-end bg-cream p-4 rounded-xl">
            <div>
              <label className="label">Quantity ({p.unit})</label>
              <input type="number" min="1" max={p.quantity_available} className="input w-28" 
                value={qty} onChange={e=>setQty(e.target.value)} />
            </div>
            <div className="flex-1">
              <label className="label">Delivery Option</label>
              <select className="input" value={delivery} onChange={e=>setDelivery(e.target.value)}>
                <option value="pickup">Pickup at farm</option>
                <option value="delivery">Delivery to buyer</option>
              </select>
            </div>
          </div>
          
          <div className="mt-4 flex gap-3">
            <button onClick={addToCart} className="btn-outline flex-1">
              <ShoppingCart size={16}/> Add to Cart
            </button>
            <button onClick={preorder} className="btn-primary flex-1" disabled={p.quantity_available <= 0}>
              Place Order
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}