import { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { Trash2, Edit } from 'lucide-react';
import Modal from '../../components/Modal';

const nav = [
  { to:'/farmer', label:'Overview' },
  { to:'/farmer/add-produce', label:'Add Produce' },
  { to:'/farmer/listings', label:'My Listings' },
];

export default function MyListings() {
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);

  const load = () => api.get('/products/mine').then(r => setList(r.data));
  useEffect(() => { load(); }, []);

  async function del(p) {
    if (!confirm(`Delete "${p.name}"?`)) return;
    await api.delete(`/products/${p.id}`);
    toast.success('Deleted'); load();
  }
  
  async function saveEdit(e) {
    e.preventDefault();
    await api.put(`/products/${edit.id}`, edit);
    toast.success('Saved'); setEdit(null); load();
  }

  return (
    <DashboardLayout navItems={nav} title="My Listings">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map(p => (
          <div key={p.id} className="card">
            {p.image_url ? (
              <img src={p.image_url} alt={p.name} className="w-full h-36 object-cover rounded-lg mb-3" />
            ) : (
              <div className="w-full h-36 bg-gray-100 flex items-center justify-center rounded-lg mb-3 text-gray-400 text-sm">No image</div>
            )}
            
            <h3 className="font-semibold">{p.name}</h3>
            <p className="text-sm text-gray-500">{p.category} • GH₵{p.price_per_unit}/{p.unit}</p>
            <p className="text-sm mt-1">Available: <b>{p.quantity_available}</b> {p.unit}</p>
            <p className="text-xs mt-1 uppercase tracking-wide text-fresh">{p.status.replace('_',' ')}</p>
            
            <div className="flex gap-2 mt-3">
              <button onClick={()=>setEdit({...p})} className="btn-outline text-xs !py-1 !px-2 flex items-center gap-1">
                <Edit size={14}/> Edit
              </button>
              <button onClick={()=>del(p)} className="btn-outline text-xs !py-1 !px-2 !border-red-400 !text-red-600 flex items-center gap-1">
                <Trash2 size={14}/> Delete
              </button>
            </div>
          </div>
        ))}
        {!list.length && <p className="text-gray-500">No listings yet.</p>}
      </div>

      <Modal open={!!edit} onClose={()=>setEdit(null)} title="Edit Listing">
        {edit && (
          <form onSubmit={saveEdit} className="space-y-3">
            <div><label className="label">Name</label>
              <input className="input" value={edit.name} onChange={e=>setEdit({...edit,name:e.target.value})}/></div>
            <div><label className="label">Price</label>
              <input type="number" className="input" value={edit.price_per_unit} onChange={e=>setEdit({...edit,price_per_unit:e.target.value})}/></div>
            <div><label className="label">Quantity</label>
              <input type="number" className="input" value={edit.quantity_available} onChange={e=>setEdit({...edit,quantity_available:e.target.value})}/></div>
            <div><label className="label">Status</label>
              <select className="input" value={edit.status} onChange={e=>setEdit({...edit,status:e.target.value})}>
                <option value="available_now">Available Now</option>
                <option value="available_soon">Available Soon</option>
                <option value="preorder">Pre-Order Available</option>
                <option value="sold_out">Sold Out</option>
              </select></div>
            <button className="btn-primary w-full mt-2">Save Changes</button>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  );
}