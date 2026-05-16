import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import api from '../api/axios'
// It renders the top navbar and an <Outlet> where the page content appears.
function Layout({ user, setUser }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await api.post('/auth/logout');
    setUser(null);
    navigate('/login');
  };

  // Active link style
  const linkClass = ({ isActive }) =>
    isActive
      ? 'bg-green-700 text-white px-4 py-2 rounded'
      : 'text-white hover:bg-blue-600 px-4 py-2 rounded transition';

  return (
    <div className="min-h-screen bg-gray-100">
      {/* ── Navbar ── */}
      <nav className="bg-green-800 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          {/* Brand */}
          <span className="text-white font-bold text-xl tracking-wide">
            SIMS
          </span>

          {/* Nav links */}
          <div className="flex flex-wrap gap-1">
            <NavLink to="/spare-parts" className={linkClass}>Spare Parts</NavLink>
            <NavLink to="/stock-in"    className={linkClass}>Stock In</NavLink>
            <NavLink to="/stock-out"   className={linkClass}>Stock Out</NavLink>
            <NavLink to="/reports"     className={linkClass}>Reports</NavLink>
          </div>

          {/* User + logout */}
          <div className="flex items-center gap-3">
            <span className="text-blue-200 text-sm hidden sm:block">
              👤 {user}
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded text-sm transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* ── Page content ── */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
