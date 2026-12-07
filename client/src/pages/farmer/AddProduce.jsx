import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { api } from '../../api';
import toast from 'react-hot-toast';
import { PlusCircle, AlertCircle, UploadCloud } from 'lucide-react';

const CATEGORIES = ['Vegetables','Fruits','Grains and Cereals','Tubers and Roots','Legumes','Cash Crops','Other Agricultural Products'];

export default function AddProduce() {
  const nav = useNavigate();
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [f, setF] = useState({
    name:'', category:'Vegetables', description:'', image_url:'',
    quantity_available:'', unit:'kg', price_per_unit:'',
    expected_harvest_date:'', delivery_options:'Pickup or delivery', status:'available_now'
  });

  const ch = e => {
    setF({ ...f, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };

  // Handle Image Upload
  async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Validate type and size
    if (!file.type.startsWith('image/')) return toast.error('Please select an image file');
    if (file.size > 5 * 1024 * 1024) return toast.error('Image must be less than 5MB');

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setF({ ...f, image_url: data.image_url });
      toast.success('Image uploaded successfully!');
    } catch (err) {
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  }

  const validate = () => {
    const newErrors = {};
    if (!f.name.trim()) newErrors.name = 'Product name is required.';
    else if (f.name.trim().length < 3) newErrors.name = 'Name must be at least 3 characters.';
    if (!f.description.trim()) newErrors.description = 'Please provide a short description.';
    if (!f.image_url) newErrors.image_url = 'An image of the product is required.';
    
    if (!f.quantity_available) newErrors.quantity_available = 'Quantity is required.';
    else if (Number(f.quantity_available) <= 0) newErrors.quantity_available = 'Quantity must be greater than 0.';
    
    if (!f.price_per_unit) newErrors.price_per_unit = 'Price is required.';
    else if (Number(f.price_per_unit) <= 0) newErrors.price_per_unit = 'Price must be greater than 0.';
    
    if (!f.expected_harvest_date) newErrors.expected_harvest_date = 'Expected harvest date is required.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  async function submit(e) {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fill out all required fields.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      await api.post('/products', f);
      toast.success('Produce listed successfully!');
      nav('/farmer/listings');
    } catch (err) { 
      toast.error(err.response?.data?.error || 'Failed to save listing'); 
    }
  }

  const FieldError = ({ name }) => {
    if (!errors[name]) return null;
    return (
      <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
        <AlertCircle size={12} /> {errors[name]}
      </p>
    );
  };

  const inputClass = (name) => `input ${errors[name] ? 'border-red-500 focus:ring-red-500' : ''}`;

  return (
    <DashboardLayout navItems={[
      { to:'/farmer', label:'Overview' },
      { to:'/farmer/add-produce', label:'Add Produce', icon: PlusCircle },
      { to:'/farmer/listings', label:'My Listings' },
    ]} title="Add Produce">
      
      <form onSubmit={submit} className="card grid sm:grid-cols-2 gap-4 max-w-3xl">
        
        <div className="sm:col-span-2">
          <label className="label">Product Name <span className="text-red-500">*</span></label>
          <input name="name" className={inputClass('name')} onChange={ch} value={f.name} />
          <FieldError name="name" />
        </div>

        <div>
          <label className="label">Category</label>
          <select name="category" className="input" onChange={ch} value={f.category}>
            {CATEGORIES.map(c=><option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Unit of Measurement</label>
          <select name="unit" className="input" onChange={ch} value={f.unit}>
            {['kg','bags','crates','tonnes','pieces'].map(u=><option key={u}>{u}</option>)}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="label">Description <span className="text-red-500">*</span></label>
          <textarea name="description" rows={3} className={inputClass('description')} onChange={ch} value={f.description} />
          <FieldError name="description" />
        </div>

        {/* Image Upload Field */}
        <div className="sm:col-span-2">
          <label className="label">Product Image <span className="text-red-500">*</span></label>
          
          {f.image_url ? (
            <div className="relative rounded-lg overflow-hidden border border-gray-200 h-48 bg-gray-50 w-full max-w-sm">
              <img src={f.image_url} alt="Preview" className="w-full h-full object-cover" />
              <button 
                type="button"
                onClick={() => setF({...f, image_url: ''})}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 text-xs px-2 hover:bg-red-600 shadow"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${errors.image_url ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-forest bg-gray-50'}`}>
              <input 
                type="file" 
                accept="image/png, image/jpeg, image/webp" 
                onChange={handleImageUpload} 
                className="hidden" 
                id="image-upload" 
              />
              <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center justify-center">
                <UploadCloud size={32} className="text-gray-400 mb-2" />
                <span className="text-sm font-medium text-forest">Click to upload image</span>
                <span className="text-xs text-gray-500 mt-1">JPG, PNG or WEBP (max 5MB)</span>
              </label>
              {uploading && <p className="text-xs text-forest mt-2 font-medium animate-pulse">Uploading...</p>}
            </div>
          )}
          <FieldError name="image_url" />
        </div>

        <div>
          <label className="label">Quantity Available <span className="text-red-500">*</span></label>
          <input name="quantity_available" type="number" className={inputClass('quantity_available')} onChange={ch} value={f.quantity_available} />
          <FieldError name="quantity_available" />
        </div>

        <div>
          <label className="label">Price per Unit (GH₵) <span className="text-red-500">*</span></label>
          <input name="price_per_unit" type="number" step="0.01" className={inputClass('price_per_unit')} onChange={ch} value={f.price_per_unit} />
          <FieldError name="price_per_unit" />
        </div>

        <div>
          <label className="label">Expected Harvest Date <span className="text-red-500">*</span></label>
          <input name="expected_harvest_date" type="date" className={inputClass('expected_harvest_date')} onChange={ch} value={f.expected_harvest_date} />
          <FieldError name="expected_harvest_date" />
        </div>

        <div>
          <label className="label">Availability Status</label>
          <select name="status" className="input" onChange={ch} value={f.status}>
            <option value="available_now">Available Now</option>
            <option value="available_soon">Available Soon</option>
            <option value="preorder">Pre-Order Available</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="label">Delivery Options</label>
          <input name="delivery_options" className="input" onChange={ch} value={f.delivery_options} />
        </div>

        <div className="sm:col-span-2 mt-2">
          <button className="btn-primary w-full py-3" disabled={uploading}>
            {uploading ? 'Uploading Image...' : 'Save Listing'}
          </button>
        </div>
        
      </form>
    </DashboardLayout>
  );
}