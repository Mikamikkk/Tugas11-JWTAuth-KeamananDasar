import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <NavLink to="/datasets" className="brand">
            Dataset Portal
          </NavLink>
          <nav className="nav-links">
            <NavLink to="/datasets" className="nav-link">
              Datasets
            </NavLink>
            {/* Menu khusus Admin hanya tampil untuk role admin (UX) */}
            {user?.role === 'admin' && (
              <NavLink to="/admin" className="nav-link">
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        {user && (
          <div className="navbar-right">
            <span>{user.email}</span>
            <span
              className={`badge ${user.role === 'admin' ? 'badge-admin' : ''}`}
            >
              {user.role}
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}