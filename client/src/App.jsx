import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './auth';
import ForgotPassword from './pages/ForgotPassword';

// Farmer
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import AddProduce from './pages/farmer/AddProduce';
import MyListings from './pages/farmer/MyListings';
import IncomingOrders from './pages/farmer/IncomingOrders';
import Inventory from './pages/farmer/Inventory';
import Weather from './pages/farmer/Weather';
import WeatherAlerts from './pages/farmer/WeatherAlerts';

// Buyer
import Browse from './pages/buyer/Browse';
import ProductDetail from './pages/buyer/ProductDetail';
import Cart from './pages/buyer/Cart';
import MyOrders from './pages/buyer/MyOrders';
import PreOrders from './pages/buyer/PreOrders';
import NearbyFarmers from './pages/buyer/NearbyFarmers';

// Shared
import Messages from './pages/shared/Messages';
import Notifications from './pages/shared/Notifications';
import Profile from './pages/shared/Profile';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Landing />;
  if (user.role === 'farmer') return <Navigate to="/farmer" replace />;
  if (user.role === 'buyer') return <Navigate to="/buyer" replace />;
  return <Navigate to="/admin" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/register" element={<Register />} />

      {/* Farmer */}
      <Route path="/farmer" element={<ProtectedRoute role="farmer"><FarmerDashboard/></ProtectedRoute>} />
      <Route path="/farmer/add-produce" element={<ProtectedRoute role="farmer"><AddProduce/></ProtectedRoute>} />
      <Route path="/farmer/listings" element={<ProtectedRoute role="farmer"><MyListings/></ProtectedRoute>} />
      <Route path="/farmer/orders" element={<ProtectedRoute role="farmer"><IncomingOrders/></ProtectedRoute>} />
      <Route path="/farmer/inventory" element={<ProtectedRoute role="farmer"><Inventory/></ProtectedRoute>} />
      <Route path="/farmer/weather" element={<ProtectedRoute role="farmer"><Weather/></ProtectedRoute>} />
      <Route path="/farmer/alerts" element={<ProtectedRoute role="farmer"><WeatherAlerts/></ProtectedRoute>} />
      <Route path="/farmer/messages" element={<ProtectedRoute role="farmer"><Messages/></ProtectedRoute>} />
      <Route path="/farmer/notifications" element={<ProtectedRoute role="farmer"><Notifications/></ProtectedRoute>} />
      <Route path="/farmer/profile" element={<ProtectedRoute role="farmer"><Profile/></ProtectedRoute>} />

      {/* Buyer */}
      <Route path="/buyer" element={<ProtectedRoute role="buyer"><Browse/></ProtectedRoute>} />
      <Route path="/buyer/product/:id" element={<ProtectedRoute role="buyer"><ProductDetail/></ProtectedRoute>} />
      <Route path="/buyer/cart" element={<ProtectedRoute role="buyer"><Cart/></ProtectedRoute>} />
      <Route path="/buyer/orders" element={<ProtectedRoute role="buyer"><MyOrders/></ProtectedRoute>} />
      <Route path="/buyer/preorders" element={<ProtectedRoute role="buyer"><PreOrders/></ProtectedRoute>} />
      <Route path="/buyer/nearby" element={<ProtectedRoute role="buyer"><NearbyFarmers/></ProtectedRoute>} />
      <Route path="/buyer/messages" element={<ProtectedRoute role="buyer"><Messages/></ProtectedRoute>} />
      <Route path="/buyer/notifications" element={<ProtectedRoute role="buyer"><Notifications/></ProtectedRoute>} />
      <Route path="/buyer/profile" element={<ProtectedRoute role="buyer"><Profile/></ProtectedRoute>} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard/></ProtectedRoute>} />
      <Route path="/admin/*" element={<ProtectedRoute role="admin"><AdminDashboard/></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}