const STATUS_COLOR_MAP = {
  booked: {
    bg: '#dbeafe',
    text: '#1d4ed8',
    border: '#93c5fd',
    label: 'booked',
  },
  'checked-in': {
    bg: '#ccfbf1',
    text: '#0f766e',
    border: '#5eead4',
    label: 'checked-in',
  },
  'in-consultation': {
    bg: '#ffedd5',
    text: '#c2410c',
    border: '#fdba74',
    label: 'in-consultation',
  },
  completed: {
    bg: '#dcfce7',
    text: '#15803d',
    border: '#86efac',
    label: 'completed',
  },
  cancelled: {
    bg: '#f1f5f9',
    text: '#475569',
    border: '#cbd5e1',
    label: 'cancelled',
  },
};

/**
 * Format an ISO/Date string into DD/MM/YYYY using UTC components
 * so midnight UTC dates do not shift across timezones.
 */
function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Presentational appointment card component.
 * Receives appointment data and an onCancel callback; never calls APIs directly.
 */
export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="appointment-card">
      <div className="card-header">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          <h3 className="doctor-name">{doctorName}</h3>
        </div>
        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-badge"
            style={{
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.text,
              borderColor: badgeStyle.border,
            }}
          >
            {badgeStyle.label}
          </span>
        </div>
      </div>

      <div className="card-details">
        <div className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{formatDateDDMMYYYY(date)}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Visit Type</span>
          <span className="detail-value capitalize">{visitType}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Fee</span>
          <span className="detail-value fee-value">₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="card-footer">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
