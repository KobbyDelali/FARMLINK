import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Sprout, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function DashboardLayout({ navItems, children, title }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-cream">
      <aside className={`fixed md:static z-50 inset-y-0 left-0 w-64 bg-white border-r border-gray-100 flex flex-col transition-transform
        ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-forest text-white p-2 rounded-lg"><Sprout size={18} /></div>
            <span className="font-extrabold text-forest">FarmLink</span>
          </div>
          <button className="md:hidden" onClick={() => setOpen(false)}><X size={18}/></button>
        </div>
        <div className="px-4 pb-3">
          <p className="text-xs text-gray-500">Signed in as</p>
          <p className="font-semibold text-sm truncate">{user?.full_name}</p>
          <p className="text-xs capitalize text-fresh">{user?.role}</p>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                  isActive ? 'bg-forest text-white' : 'hover:bg-cream text-charcoal'
                }`
              }
            >
              {item.icon && <item.icon size={16} />}
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={() => { logout(); nav('/'); }}
          className="m-3 flex items-center gap-2 text-sm px-3 py-2 rounded-lg hover:bg-red-50 text-red-600"
        >
          <LogOut size={16} /> Logout
        </button>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="sticky top-0 z-30 bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-3 md:hidden">
          <button onClick={() => setOpen(true)}><Menu /></button>
          <span className="font-semibold">{title || 'Dashboard'}</span>
        </div>
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          <h1 className="hidden md:block text-2xl font-bold mb-6">{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}