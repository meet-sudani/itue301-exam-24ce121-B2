import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const VISIT_STAGES = ['booked', 'checked-in', 'in-consultation', 'completed'];

export default function DoctorPanel() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [appointmentId, setAppointmentId] = useState('');
  const [nextStatus, setNextStatus] = useState('checked-in');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      setLoadingDoctors(true);
      try {
        const data = await api.getDoctors();
        if (active) setDoctors(data.doctors || []);
      } catch (err) {
        if (active) setErrorMessage(err.message || 'Failed to load doctor roster.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleAvailability = async (doc) => {
    setErrorMessage('');
    setStatusMessage('');
    try {
      const data = await api.toggleDoctorAvailability(doc._id, !doc.isAvailable, token);
      setDoctors((prev) =>
        prev.map((item) => (item._id === doc._id ? data.doctor : item))
      );
      setStatusMessage(
        `${data.doctor.name} marked as ${
          data.doctor.isAvailable ? 'Available' : 'Unavailable'
        } (doctor cache invalidated).`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setErrorMessage(err.message || 'Unable to update availability.');
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');
    setUpdatingStatus(true);
    try {
      const data = await api.updateAppointmentStatus(
        appointmentId.trim(),
        nextStatus,
        token
      );
      setStatusMessage(
        `Appointment ${data.appointment.appointmentNo} moved to '${data.appointment.status}'.`
      );
      setAppointmentId('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setErrorMessage(err.message || 'Unable to advance appointment status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Doctor Panel</h1>
          <p className="page-subtitle">
            Welcome, {user?.name || 'Doctor'}. Manage consultation availability and patient visit stages.
          </p>
        </div>
        <span className="role-pill role-doctor">Lazy-Loaded Route (/doctor)</span>
      </div>

      {statusMessage && (
        <div className="alert alert-success" role="status">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="alert alert-error" role="alert">
          {errorMessage}
        </div>
      )}

      <div className="doctor-panel-grid">
        <div className="panel-card">
          <h2>Appointment Status Progression</h2>
          <p className="sidebar-hint">
            Advance patient consultations strictly forward along the clinical workflow:
          </p>
          <div className="stage-pipeline">
            {VISIT_STAGES.map((stage, idx) => (
              <span key={stage} className="stage-step">
                {stage}
                {idx < VISIT_STAGES.length - 1 ? ' → ' : ''}
              </span>
            ))}
          </div>

          <form onSubmit={handleStatusUpdate} className="booking-form">
            <div className="form-group">
              <label htmlFor="appt-id-input">Appointment MongoDB ID</label>
              <input
                id="appt-id-input"
                type="text"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                placeholder="Paste appointment _id"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="next-status-select">Target Next Status</label>
              <select
                id="next-status-select"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                <option value="checked-in">checked-in</option>
                <option value="in-consultation">in-consultation</option>
                <option value="completed">completed</option>
              </select>
            </div>

            <button type="submit" className="btn-primary" disabled={updatingStatus}>
              {updatingStatus ? 'Updating Status…' : 'Advance Visit Status'}
            </button>
          </form>
        </div>

        <div className="panel-card">
          <h2>Doctor Availability &amp; Cache Control</h2>
          <p className="sidebar-hint">
            Toggling availability calls PATCH /api/v1/doctors/:id and invalidates the node-cache key.
          </p>

          {loadingDoctors ? (
            <div className="loading-state">
              <span className="spinner" />
              <span>Loading doctor roster…</span>
            </div>
          ) : (
            <div className="doctor-mini-list">
              {doctors.map((doc) => (
                <div key={doc._id} className="doctor-mini-item">
                  <div>
                    <strong>{doc.name}</strong>
                    <span className="doc-spec">
                      {doc.specialization} · ₹{doc.consultationFee}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={doc.isAvailable ? 'btn-secondary-sm' : 'btn-primary-sm'}
                    onClick={() => handleToggleAvailability(doc)}
                  >
                    {doc.isAvailable ? 'Set Unavailable' : 'Set Available'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
