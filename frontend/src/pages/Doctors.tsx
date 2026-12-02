import { useClinic } from '../context/ClinicContext';
import {
  Stethoscope, Mail, Phone, Calendar, CheckCircle2, XCircle,
  Brain, Eye, Sparkles, HeartPulse
} from 'lucide-react';
import './Doctors.css';
import { useLanguage } from '../context/LanguageContext';


const SPEC_ICONS: Record<string, React.ComponentType<{ size?: number; color?: string; className?: string }>> = {
  'General Practice': Stethoscope,
  'Gynecology': HeartPulse,
  'Dental': Sparkles,
  'Mental Health': Brain,
  'Ophthalmology': Eye,
};

export default function Doctors() {
  const { t } = useLanguage();
  const { doctors, appointments, queue, records } = useClinic();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('Medical Staff')}</h1>
          <p className="page-subtitle">{doctors.length} {t('doctors')}</p>
        </div>
      </div>

      {doctors.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon tone-blue"><Stethoscope size={28} /></div>
            <h5 className="empty-state-title">{t('No doctors on duty')}</h5>
            <p className="empty-state-body">{t('There are currently no clinical doctors or specialists registered in the directory.')}</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {doctors.map(d => {
          const SpecIcon = SPEC_ICONS[d.specialization] ?? Stethoscope;
          const apptCount = appointments.filter(a => a.doctorId === d.id).length;
          // A completed doctor visit is finalized in the clinical queue. The
          // old metric counted completed appointments, which excluded normal
          // walk-in consultations and made the doctor total look wrong.
          const completedQueueIds = new Set(queue.filter(item => item.stage === 'Completed').map(item => item.id));
          const completedCount = records.filter(record => {
            if (record.doctorId !== d.id) return false;
            if (record.queueItemId) return completedQueueIds.has(record.queueItemId);
            return queue.some(item => item.stage === 'Completed' && item.assignedDoctorId === d.id && item.patientId === record.patientId);
          }).length;

          return (
            <div key={d.id} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
              {/* Decorative bg circle */}
              <div style={{
                position: 'absolute', top: -20, right: -20,
                width: 100, height: 100, borderRadius: '50%',
                background: 'var(--clr-primary-500)', opacity: 0.06,
              }} />

              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
                <div className="doctor-directory-avatar">
                  <SpecIcon size={24} color="#ffffff" />
                  {(d.avatarUrl || d.avatar) && (
                    <img
                      src={d.avatarUrl || d.avatar}
                      alt={`${d.firstName} ${d.lastName}`}
                      onError={event => { event.currentTarget.style.display = 'none'; }}
                    />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '1rem', fontFamily: 'var(--font-heading)' }}>
                    {d.firstName} {d.lastName}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--clr-text-secondary)', marginTop: '0.2rem' }}>
                    {d.specialization}
                  </div>
                  <div style={{ marginTop: '0.5rem' }}>
                    {d.available ? (
                      <span className="badge badge-blue"><CheckCircle2 size={10} /> {t('Available')}</span>
                    ) : (
                      <span className="badge badge-red"><XCircle size={10} /> {t('Unavailable')}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="divider" />

              {/* Contact */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', margin: '0.875rem 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--clr-text-secondary)' }}>
                  <Mail size={13} /> {d.email}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--clr-text-secondary)' }}>
                  <Phone size={13} /> {d.phone}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--clr-text-secondary)' }}>
                  <Calendar size={13} /> {d.schedule.join(', ')}
                </div>
              </div>

              <div className="divider" />

              {/* Stats */}
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.875rem' }}>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--clr-primary-400)' }}>
                    {apptCount}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-muted)' }}>{t('Total Appointments')}</div>
                </div>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--clr-primary-400)' }}>
                    {completedCount}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-muted)' }}>{t('Completed')}</div>
                </div>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--clr-text-primary)' }}>
                    {d.gender[0]}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-muted)' }}>{t('Gender')}</div>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}
    </div>
  );
}
