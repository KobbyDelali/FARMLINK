import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';

const STATUS = {
  available_now: { label: 'Available Now', cls: 'bg-green-100 text-green-800' },
  available_soon: { label: 'Available Soon', cls: 'bg-yellow-100 text-yellow-800' },
  preorder: { label: 'Pre-Order', cls: 'bg-blue-100 text-blue-800' },
  sold_out: { label: 'Sold Out', cls: 'bg-gray-200 text-gray-700' },
  paused: { label: 'Paused', cls: 'bg-gray-200 text-gray-700' },
};

export default function ProductCard({ p }) {
  const st = STATUS[p.status] || STATUS.available_now;
  return (
    <Link to={`/buyer/product/${p.id}`} className="card hover:shadow-md transition overflow-hidden p-0">
      <div className="h-44 bg-gray-100 overflow-hidden">
        {p.image_url ? (
          <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">No image</div>
        )}
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start gap-2">
          <h3 className="font-semibold text-lg">{p.name}</h3>
          <span className={`text-xs px-2 py-1 rounded ${st.cls}`}>{st.label}</span>
        </div>
        <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
          <MapPin size={14} /> {p.farm_location || 'Ghana'}
        </p>
        <div className="mt-3 flex justify-between items-end">
          <p className="text-forest font-bold">
            GH₵ {Number(p.price_per_unit).toFixed(2)}
            <span className="text-xs text-gray-500 font-normal">/{p.unit}</span>
          </p>
          <p className="text-xs text-gray-500">{p.quantity_available} {p.unit} left</p>
        </div>
      </div>
    </Link>
  );
}