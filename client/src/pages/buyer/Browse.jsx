import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import ProductCard from '../../components/ProductCard';
import { api } from '../../api';
import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth';

const CATS = ['','Vegetables','Fruits','Grains and Cereals','Tubers and Roots','Legumes','Cash Crops','Other Agricultural Products'];

export default function Browse() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({ search:'', category:'', location:'', minPrice:'', maxPrice:'' });

  useEffect(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([_,v])=>v));
    api.get('/products', { params }).then(r => setProducts(r.data));
  }, [filters]);

  return (
    <DashboardLayout
      title="Browse Produce"
      navItems={[
        { to:'/buyer', label:'Browse' },
        { to:'/buyer/nearby', label:'Nearby Farmers' },
        { to:'/buyer/cart', label:'Cart' },
        { to:'/buyer/orders', label:'My Orders' },
        { to:'/buyer/preorders', label:'Pre-Orders' },
        { to:'/buyer/messages', label:'Messages' },
        { to:'/buyer/notifications', label:'Notifications' },
        { to:'/buyer/profile', label:'Profile' },
      ]}>
      <div className="card mb-6 grid md:grid-cols-5 gap-3">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-3 text-gray-400" size={16}/>
          <input placeholder="Search produce…" className="input pl-9"
            value={filters.search} onChange={e=>setFilters({...filters,search:e.target.value})}/>
        </div>
        <select className="input" value={filters.category} onChange={e=>setFilters({...filters,category:e.target.value})}>
          {CATS.map(c=><option key={c} value={c}>{c||'All Categories'}</option>)}
        </select>
        <input className="input" placeholder="Location" value={filters.location}
          onChange={e=>setFilters({...filters,location:e.target.value})}/>
        <div className="flex gap-2">
          <input className="input" placeholder="Min GH₵" value={filters.minPrice}
            onChange={e=>setFilters({...filters,minPrice:e.target.value})}/>
          <input className="input" placeholder="Max GH₵" value={filters.maxPrice}
            onChange={e=>setFilters({...filters,maxPrice:e.target.value})}/>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {products.map(p => <ProductCard key={p.id} p={p} />)}
      </div>
      {!products.length && <p className="text-gray-500 mt-6">No products found.</p>}
    </DashboardLayout>
  );
}