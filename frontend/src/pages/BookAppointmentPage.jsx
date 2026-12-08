import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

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

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorLoadError, setDoctorLoadError] = useState('');

  // Controlled form state
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorLoadError('');
      try {
        const data = await api.getDoctors();
        if (!active) return;
        const list = data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((doc) => doc.isAvailable) || list[0];
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (!active) return;
        setDoctorLoadError(err.message || 'Unable to load doctors list.');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }

    fetchDoctors();
    return () => {
      active = false;
    };
  }, []);

  // Derive payable fee during render (never stored in separate state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setBookedAppointmentNo('');
    setSubmitting(true);

    try {
      const data = await api.bookAppointment(
        { doctorId, date, timeSlot, visitType },
        token
      );
      setBookedAppointmentNo(data.appointmentNo || data.appointment?.appointmentNo);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setSubmitError(err.message || 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Book an Appointment</h1>
          <p className="page-subtitle">
            Choose your doctor, preferred morning slot, and consultation mode.
          </p>
        </div>
        <Link to="/my-appointments" className="btn-secondary">
          View My Appointments
        </Link>
      </div>

      <div className="booking-grid">
        <div className="panel-card">
          {loadingDoctors ? (
            <div className="loading-state">
              <span className="spinner" />
              <span>Loading clinic doctors…</span>
            </div>
          ) : doctorLoadError ? (
            <div className="alert alert-error">{doctorLoadError}</div>
          ) : (
            <form onSubmit={handleSubmit} className="booking-form">
              <div className="form-group">
                <label htmlFor="doctor-select">Select Doctor</label>
                <select
                  id="doctor-select"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    -- Choose a doctor --
                  </option>
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id}>
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                      {!doc.isAvailable ? ' [Unavailable]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="appointment-date">Appointment Date</label>
                  <input
                    id="appointment-date"
                    type="date"
                    min={getTodayDateString()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="time-slot">Time Slot</label>
                  <select
                    id="time-slot"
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
              </div>

              <div className="form-group">
                <label htmlFor="visit-type">Visit Type</label>
                <select
                  id="visit-type"
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value)}
                  required
                >
                  <option value="in-person">In-Person Consultation (100% fee)</option>
                  <option value="video">Video Consultation (20% discount)</option>
                </select>
              </div>

              <div className="fee-banner" aria-live="polite">
                <span>Payable fee: ₹{payableFee !== null ? payableFee : '___'}</span>
                {visitType === 'video' && selectedDoctor && (
                  <small className="fee-note">
                    20% video discount applied (Base ₹{selectedDoctor.consultationFee})
                  </small>
                )}
              </div>

              {submitError && (
                <div className="alert alert-error" role="alert">
                  {submitError}
                </div>
              )}

              {bookedAppointmentNo && (
                <div className="alert alert-success" role="status">
                  <strong>Appointment Confirmed!</strong> Booking Reference:{' '}
                  <code>{bookedAppointmentNo}</code>
                </div>
              )}

              <button
                type="submit"
                className="btn-primary"
                disabled={submitting || !doctorId}
              >
                {submitting ? 'Confirming Booking…' : 'Confirm Appointment'}
              </button>
            </form>
          )}
        </div>

        <aside className="panel-card info-sidebar">
          <h2>Clinic Doctors &amp; Availability</h2>
          <p className="sidebar-hint">
            Doctor availability and fees are fetched live from the server.
          </p>
          <div className="doctor-mini-list">
            {doctors.map((doc) => (
              <div key={doc._id} className="doctor-mini-item">
                <div>
                  <strong>{doc.name}</strong>
                  <span className="doc-spec">{doc.specialization}</span>
                </div>
                <div className="doc-meta">
                  <span className="doc-fee">₹{doc.consultationFee}</span>
                  <span
                    className={
                      doc.isAvailable ? 'avail-pill available' : 'avail-pill unavailable'
                    }
                  >
                    {doc.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
