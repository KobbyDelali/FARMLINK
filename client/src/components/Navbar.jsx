import { Link, useNavigate } from 'react-router-dom';
import { Sprout, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../auth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  const dash = user?.role === 'farmer' ? '/farmer' : user?.role === 'buyer' ? '/buyer' : '/admin';

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-forest text-white p-2 rounded-lg"><Sprout size={20} /></div>
          <span className="font-extrabold text-lg text-forest">FarmLink</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <a href="/#how" className="hover:text-forest">How It Works</a>
          <a href="/#browse" className="hover:text-forest">Browse Produce</a>
          <a href="/#about" className="hover:text-forest">About</a>
          <a href="/#contact" className="hover:text-forest">Contact</a>
        </nav>
        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <Link to={dash} className="btn-outline">Dashboard</Link>
              <button onClick={() => { logout(); nav('/'); }} className="btn-primary">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline">Login</Link>
              <Link to="/register" className="btn-primary">Get Started</Link>
            </>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t px-4 py-3 space-y-2 bg-white">
          <a href="/#how" className="block py-1">How It Works</a>
          <a href="/#browse" className="block py-1">Browse Produce</a>
          <a href="/#about" className="block py-1">About</a>
          <a href="/#contact" className="block py-1">Contact</a>
          {user ? (
            <>
              <Link to={dash} className="btn-outline w-full" onClick={()=>setOpen(false)}>Dashboard</Link>
              <button onClick={() => { logout(); nav('/'); }} className="btn-primary w-full">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline w-full" onClick={()=>setOpen(false)}>Login</Link>
              <Link to="/register" className="btn-primary w-full" onClick={()=>setOpen(false)}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}