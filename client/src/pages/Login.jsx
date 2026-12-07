import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Sprout } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const u = await login(email, password);
      toast.success('Welcome back!');
      nav(u.role === 'farmer' ? '/farmer' : u.role === 'buyer' ? '/buyer' : '/admin');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="card max-w-md w-full">
        <div className="text-center mb-6">
          <div className="inline-flex bg-forest text-white p-3 rounded-xl mb-3"><Sprout size={24}/></div>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-gray-500">Log in to your FarmLink account</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" required value={email} onChange={e=>setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" required value={password} onChange={e=>setPassword(e.target.value)} />
          </div>
          
          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm text-forest hover:underline font-medium">
              Forgot password?
            </Link>
          </div>
          
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Logging in…' : 'Log In'}
          </button>
        </form>

        <p className="text-center text-sm mt-4 text-gray-600">
          No account? <Link to="/register" className="text-forest font-semibold">Create one</Link>
        </p>
      </div>
    </div>
  );
}