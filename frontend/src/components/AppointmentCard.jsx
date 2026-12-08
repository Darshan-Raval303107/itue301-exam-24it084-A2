// Colour map for appointment status pills
const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

/**
 * Formats an ISO date string or Date into DD/MM/YYYY.
 */
function formatDate(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Purely presentational card for displaying a single appointment.
 * Never makes any API calls.
 */
function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const pillColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <div
      className="appointment-card"
      style={{ borderLeftColor: pillColor }}
    >
      <div className="appointment-card-header">
        <span className="appointment-no">#{appointmentNo}</span>
        <div className="appointment-badges">
          {visitType === 'video' && <span className="badge-video">VIDEO</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: pillColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <h3 className="appointment-doctor">{doctorName}</h3>

      <div className="appointment-meta">
        <div className="appointment-meta-grid">
          <div className="meta-item">
            <span className="meta-label">Date</span>
            <span className="meta-value">{formatDate(date)}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Time Slot</span>
            <span className="meta-value">{timeSlot}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Visit Type</span>
            <span className="meta-value">{visitType}</span>
          </div>
        </div>

        <div className="appointment-fee">₹{fee}</div>
      </div>

      {status === 'booked' && (
        <div className="appointment-card-footer">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel && onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default AppointmentCard;
