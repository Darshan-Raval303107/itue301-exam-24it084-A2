import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

/**
 * Doctor Panel page (doctor role only).
 * Lists doctors and allows toggling their availability via PATCH /doctors/:id.
 */
function DoctorPanel() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get(`${API_URL}/doctors`);
        setDoctors(res.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load doctors.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  const handleToggle = async (doctorId) => {
    setError('');
    try {
      const res = await axios.patch(
        `${API_URL}/doctors/${doctorId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = res.data.data;
      setDoctors((prev) =>
        prev.map((d) => (d._id === updated._id ? updated : d))
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.response?.data?.message || 'Failed to update availability.');
    }
  };

  return (
    <div className="page-container">
      <div className="card">
        <h1>Doctor Panel</h1>
        <p className="subtitle">Manage doctor availability</p>

        {error && <div className="alert-error">{error}</div>}
        {loading && <p>Loading doctors...</p>}

        {!loading &&
          doctors.map((doc) => (
            <div key={doc._id} className="doctor-row">
              <div>
                <strong>{doc.name}</strong> ({doc.specialization}) — ₹
                {doc.consultationFee}
              </div>
              <div className="doctor-row-actions">
                <span
                  className="status-pill"
                  style={{
                    backgroundColor: doc.isAvailable ? '#16a34a' : '#6b7280',
                  }}
                >
                  {doc.isAvailable ? 'Available' : 'Unavailable'}
                </span>
                <button
                  type="button"
                  className="btn-toggle"
                  onClick={() => handleToggle(doc._id)}
                >
                  Toggle Availability
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default DoctorPanel;
