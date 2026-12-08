import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

/**
 * Book Appointment page.
 * Fetches doctors from GET /doctors, computes payable fee during render,
 * and submits POST /appointments with { doctorId, date, timeSlot, visitType }.
 */
function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get(`${API_URL}/doctors`);
        const list = res.data.data || [];
        setDoctors(list);

        // Pre-select the first available doctor if present
        const firstAvailable = list.find((d) => d.isAvailable);
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load doctors.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  // Compute payable fee DURING RENDER (not stored in state)
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(0.8 * selectedDoctor.consultationFee)
      : selectedDoctor.consultationFee
    : '___';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setSubmitting(true);

    try {
      // Send only { doctorId, date, timeSlot, visitType } (server computes fee)
      const res = await axios.post(
        `${API_URL}/appointments`,
        { doctorId, date, timeSlot, visitType },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const created = res.data.data;
      setSuccessMessage(
        `Appointment booked successfully! Appointment No: ${created.appointmentNo}`
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(
        err.response?.data?.message || 'Failed to book appointment. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h1>Book Appointment</h1>

        {error && <div className="alert-error">{error}</div>}
        {successMessage && <div className="alert-success">{successMessage}</div>}

        {loadingDoctors ? (
          <p>Loading doctors...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="doctor">Doctor</label>
              <select
                id="doctor"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
              >
                <option value="">-- Select a Doctor --</option>
                {doctors.map((doc) => (
                  <option
                    key={doc._id}
                    value={doc._id}
                    disabled={!doc.isAvailable}
                  >
                    {doc.name} ({doc.specialization}) - ₹{doc.consultationFee}
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot">Time Slot</label>
              <select
                id="timeSlot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="visitType">Visit Type</label>
              <select
                id="visitType"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
                required
              >
                <option value="in-person">In-Person</option>
                <option value="video">Video (20% off)</option>
              </select>
            </div>

            <div className="fee-banner">
              <span>Payable fee: ₹</span>
              <span className="fee-amount">{payableFee}</span>
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default BookAppointmentPage;
