import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Campaign from './pages/Campaign';
import MyCampaigns from './pages/MyCampaigns';
import Admin from './pages/Admin';

const Only = ({ role, children }) => (useAuth().user?.role === role ? children : <Navigate to="/login" />);

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <nav>
        <Link to="/" className="brand">FundRaise</Link>
        <div>
          {user?.role === 'creator' && <Link to="/mine">My campaigns</Link>}
          {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user ? (
            <>
              <span>{user.name} ({user.role})</span>
              <button className="ghost" onClick={logout}>Log out</button>
            </>
          ) : (
            <Link to="/login">Log in</Link>
          )}
        </div>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/campaigns/:id" element={<Campaign />} />
          <Route path="/mine" element={<Only role="creator"><MyCampaigns /></Only>} />
          <Route path="/admin" element={<Only role="admin"><Admin /></Only>} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
