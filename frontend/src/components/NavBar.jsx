import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Top navigation bar using React Router Link/NavLink (no full-page reloads).
 */
function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <Link to={token ? '/book' : '/'}>MediSlot</Link>
        </div>

        <div className="navbar-links">
          {!token ? (
            <NavLink to="/" end>
              Login
            </NavLink>
          ) : (
            <>
              {role === 'patient' && (
                <>
                  <NavLink to="/book">Book Appointment</NavLink>
                  <NavLink to="/my-appointments">My Appointments</NavLink>
                </>
              )}
              {role === 'doctor' && (
                <NavLink to="/doctor">Doctor Panel</NavLink>
              )}
              <span className="navbar-user">
                {user?.name} ({role})
              </span>
              <button
                type="button"
                className="btn-logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
