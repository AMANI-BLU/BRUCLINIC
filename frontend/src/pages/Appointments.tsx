import { useState } from 'react';
import { useClinic } from '../context/ClinicContext';
import { useAuth } from '../context/AuthContext';
import type { Appointment, AppointmentStatus, AppointmentType, Priority } from '../types';
import { Plus, Search, X, Edit2, Trash2, CalendarDays } from 'lucide-react';
import { firstError, validateDate, validateRequired, validateTime, validateTextLength, sanitizeInput } from '../utils/validation';
import { patientCodeFor, patientNameFor, patientOptionLabel } from '../utils/patient';
import ConfirmModal from '../components/ConfirmModal';
import ModalPortal from '../components/ModalPortal';
import LoadingButton from '../components/LoadingButton';
import { formatTime12 } from '../utils/date';
import { normalizeDoctorName, stripDoctorTitle } from '../utils/doctorName';
import { useLanguage } from '../context/LanguageContext';


const PRIORITY_COLORS: Record<Priority, string> = {
  Low: 'badge-blue', Medium: 'badge-gray', High: 'badge-red', Critical: 'badge-red',
};

const EMPTY_APPT: Omit<Appointment, 'id'> = {
  patientId: '', patientName: '', doctorId: '', doctorName: '',
  date: '', time: '', type: 'General', status: 'Scheduled',
  reason: '', priority: 'Medium',
};

export default function Appointments() {
  const { t } = useLanguage();
  const { appointments, patients, doctors, addAppointment, updateAppointment, deleteAppointment } = useClinic();
  const { role } = useAuth();
  // Reception can view the schedule, but appointment creation and changes
  // belong to the OPD/admin scheduling workflow.
  const canManageAppointments = role === 'admin' || role === 'opd';
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<AppointmentStatus | 'All'>('All');
  const [modal, setModal] = useState<{ open: boolean; appt?: Appointment }>({ open: false });
  const [form, setForm] = useState<Omit<Appointment, 'id'>>(EMPTY_APPT);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filtered = appointments.filter(a => {
    const q = search.toLowerCase();
    const matchSearch = `${a.patientName} ${a.doctorName} ${a.type} ${a.reason}`.toLowerCase().includes(q);
    const matchStatus = filterStatus === 'All' || a.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const openAdd = () => { setForm(EMPTY_APPT); setFormError(null); setModal({ open: true }); };
  const openEdit = (a: Appointment) => { setForm({ ...a }); setFormError(null); setModal({ open: true, appt: a }); };
  const close = () => { setFormError(null); setModal({ open: false }); };

  const handlePatientChange = (id: string) => {
    const p = patients.find(x => x.id === id);
    setForm(f => ({ ...f, patientId: id, patientName: p ? `${p.firstName} ${p.lastName}` : '' }));
  };

  const handleDoctorChange = (id: string) => {
    const d = doctors.find(x => x.id === id);
    setForm(f => ({ ...f, doctorId: id, doctorName: d ? stripDoctorTitle(`${d.firstName} ${d.lastName}`) : '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const requiredErrors = validateRequired(form, {
      patientId: 'Patient', patientName: 'Patient', doctorId: 'Doctor', doctorName: 'Doctor',
      date: 'Date', time: 'Time', reason: 'Reason',
    });
    const error = firstError(
      ...Object.values(requiredErrors),
      validateDate(form.date, 'Appointment date'),
      validateTime(form.time, 'Appointment time'),
      validateTextLength(form.reason, 'Reason', { min: 3, max: 500, required: true }),
    );
    if (error) {
      setFormError(error);
      return;
    }
    const cleanForm = {
      ...form,
      reason: sanitizeInput(form.reason),
      notes: form.notes ? sanitizeInput(form.notes) : undefined,
    };
    try {
      setSaving(true);
      if (modal.appt) await updateAppointment(modal.appt.id, cleanForm);
      else await addAppointment(cleanForm);
      close();
    } catch (cause) {
      setFormError(cause instanceof Error ? cause.message : 'Could not save this appointment.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = (id: string, status: AppointmentStatus) => {
    updateAppointment(id, { status });
  };

  const handleDelete = (id: string) => {
    setDeleteTargetId(id);
  };

  const counts = {
    All: appointments.length,
    Scheduled: appointments.filter(a => a.status === 'Scheduled').length,
    Completed: appointments.filter(a => a.status === 'Completed').length,
    Cancelled: appointments.filter(a => a.status === 'Cancelled').length,
    'No-Show': appointments.filter(a => a.status === 'No-Show').length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('Appointments')}</h1>
          <p className="page-subtitle">{appointments.length} {t('appointments')}</p>
        </div>
        {canManageAppointments && (
          <button className="btn btn-primary" id="add-appointment-btn" onClick={openAdd}>
            <Plus size={16} /> {t('New Appointment')}
          </button>
        )}
      </div>

      {role === 'receptionist' && (
        <div className="alert alert-info py-2 px-3" role="note">
          {t('Reception has read-only access to the appointment schedule. New appointments and schedule changes are handled by OPD/admin staff.')}
        </div>
      )}

      {/* Filters */}
      <div className="filters-bar" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-bar">
          <Search size={16} className="icon" />
          <input id="appt-search" placeholder={t('Search patient, doctor, type…')} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="pill-tabs">
          {(['All', 'Scheduled', 'Completed', 'Cancelled', 'No-Show'] as const).map(s => (
            <button key={s} className={`pill-tab ${filterStatus === s ? 'active' : ''}`} onClick={() => setFilterStatus(s)}>
              {t(s)} <span style={{ opacity: 0.7, fontSize: '0.72rem' }}>({counts[s]})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>{t('Patient')}</th>
              <th>{t('Doctor')}</th>
              <th>{t('Date & Time')}</th>
              <th>{t('Type')}</th>
              <th>{t('Priority')}</th>
              <th>{t('Status')}</th>
              {canManageAppointments && <th>{t('Actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr className="empty-state-row">
                <td colSpan={canManageAppointments ? 7 : 6}>
                  <div className="empty-state">
                    <div className="empty-state-icon tone-blue"><CalendarDays size={28} /></div>
                    <h5 className="empty-state-title">{t('No appointments scheduled')}</h5>
                    <p className="empty-state-body">{t('No appointments match this filter.')}</p>
                  </div>
                </td>
              </tr>
            ) : filtered.map(a => (
              <tr key={a.id}>
                <td>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{patientNameFor(patients, a.patientId, a.patientName)}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--clr-text-muted)' }}>{patientCodeFor(patients, a.patientId)} · {a.reason}</div>
                </td>
                <td style={{ fontSize: '0.875rem' }}>{normalizeDoctorName(a.doctorName)}</td>
                <td>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{a.date}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--clr-text-muted)' }}>
                    {formatTime12(a.time)}
                  </div>
                </td>
                <td><span className="badge badge-blue">{t(a.type)}</span></td>
                <td><span className={`badge ${PRIORITY_COLORS[a.priority]}`}>{t(a.priority)}</span></td>
                <td>
                  {canManageAppointments ? (
                    <select
                      value={a.status}
                      onChange={e => handleStatusChange(a.id, e.target.value as AppointmentStatus)}
                      className="status-select"
                      style={{ background: 'var(--clr-bg-hover)', border: '1px solid var(--clr-border)', borderRadius: 6, color: 'var(--clr-text-primary)', padding: '0.2rem 0.5rem', fontSize: '0.8rem', cursor: 'pointer' }}
                    >
                      {(['Scheduled', 'Completed', 'Cancelled', 'No-Show'] as AppointmentStatus[]).map(s => (
                      <option key={s} value={s}>{t(s)}</option>
                      ))}
                    </select>
                  ) : (
                    <span className="badge badge-gray">{t(a.status)}</span>
                  )}
                </td>
                {canManageAppointments && (
                  <td>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      <button className="btn btn-secondary btn-sm btn-icon" title={t('Edit')} aria-label={t('Edit')} onClick={() => openEdit(a)}><Edit2 size={15} /></button>
                      <button className="btn btn-danger btn-sm btn-icon" title={t('Delete')} aria-label={t('Delete')} onClick={() => handleDelete(a.id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal.open && (
        <ModalPortal>
        <div className="modal-overlay" onClick={() => !saving && close()}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.96rem' }}>
                {modal.appt ? <><Edit2 size={16} className="text-primary" /> {t('Edit Appointment')}</> : <><CalendarDays size={16} className="text-primary" /> {t('New Appointment')}</>}
              </h2>
              <button type="button" className="modal-close-btn" onClick={close} disabled={saving} aria-label="Close dialog"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} noValidate>
              {formError && <div className="alert alert-danger py-2 px-3" role="alert">{formError}</div>}
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">{t('Patient')} *</label>
                  <select required value={form.patientId} onChange={e => handlePatientChange(e.target.value)}>
                    <option value="">{t('Select patient…')}</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{patientOptionLabel(p)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('Doctor')} *</label>
                  <select required value={form.doctorId} onChange={e => handleDoctorChange(e.target.value)}>
                    <option value="">{t('Select doctor…')}</option>
                    {doctors.length === 0 ? (
                      <option value="" disabled>{t('No doctors currently registered')}</option>
                    ) : (
                      doctors.map(d => <option key={d.id} value={d.id}>{d.firstName} {d.lastName} — {d.specialization}</option>)
                    )}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('Date')} *</label>
                  <input required type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('Time')} *</label>
                  <input required type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">{t('Type')}</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as AppointmentType }))}>
                    {(['General','Dental','Eye Care','Mental Health','Specialist','Emergency'] as AppointmentType[]).map(type => <option key={type}>{t(type)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('Priority')}</label>
                  <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as Priority }))}>
                    {(['Low','Medium','High','Critical'] as Priority[]).map(p => <option key={p}>{t(p)}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">{t('Reason for Visit')} *</label>
                  <input required value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} placeholder={t('Brief description of the visit reason')} />
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label className="form-label">{t('Notes')}</label>
                  <textarea rows={3} value={form.notes ?? ''} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder={t('Additional notes…')} style={{ resize: 'vertical' }} />
                </div>
              </div>
              <div className="modal-footer" style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={close} disabled={saving}>{t('Cancel')}</button>
                <LoadingButton type="submit" className="btn btn-primary" loading={saving} loadingLabel={t(modal.appt ? 'Saving…' : 'Booking…')}>
                  {t(modal.appt ? 'Save Changes' : 'Book Appointment')}
                </LoadingButton>
              </div>
            </form>
          </div>
        </div>
        </ModalPortal>
      )}

      {/* Delete Appointment Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title={t('Delete Appointment')}
        message={t('Are you sure you want to delete this scheduled appointment? This action cannot be undone.')}
        confirmText={t('Delete Appointment')}
        variant="danger"
        icon="trash"
        onClose={() => setDeleteTargetId(null)}
        onConfirm={async () => {
          if (deleteTargetId) {
            await deleteAppointment(deleteTargetId);
            setDeleteTargetId(null);
          }
        }}
      />
    </div>
  );
}
