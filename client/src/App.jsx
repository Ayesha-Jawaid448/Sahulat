import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerHome from './pages/customer/Home';
import NewBooking from './pages/customer/NewBooking';
import Wallet from './pages/customer/Wallet';
import Receipt from './pages/customer/Receipt';
import BookingDetail from './pages/BookingDetail';
import ProviderHome from './pages/provider/Home';
import Apply from './pages/provider/Apply';
import AdminDashboard from './pages/admin/Dashboard';
import AdminProviders from './pages/admin/Providers';
import PreviewDashboard from './pages/PreviewDashboard';

const HOME = { customer: CustomerHome, provider: ProviderHome, admin: AdminDashboard };

function RoleHome() {
  const { user } = useAuth();
  const Page = HOME[user.role];
  return <Page />;
}

// Frontend guard (the real security check is on the server)
function Private({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-10 text-center text-ink-soft">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-10 text-center text-ink-soft">Loading...</p>;
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
      <Route path="/preview" element={<PreviewDashboard />} />
      <Route element={<Private><Layout /></Private>}>
        <Route path="/" element={<RoleHome />} />
        <Route path="/bookings/:id" element={<BookingDetail />} />
        <Route path="/receipt/:bookingId" element={<Receipt />} />
        <Route path="/book" element={<Private roles={['customer']}><NewBooking /></Private>} />
        <Route path="/wallet" element={<Private roles={['customer']}><Wallet /></Private>} />
        <Route path="/apply" element={<Private roles={['provider']}><Apply /></Private>} />
        <Route path="/providers" element={<Private roles={['admin']}><AdminProviders /></Private>} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
