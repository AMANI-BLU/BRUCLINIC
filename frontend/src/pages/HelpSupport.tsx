import { useEffect, useState } from 'react';
import { BookOpen, Download, ExternalLink, LifeBuoy, Mail, Phone, Send } from 'lucide-react';
import { LANGUAGE_OPTIONS, useLanguage, type Language } from '../context/LanguageContext';
import './HelpSupport.css';

const MANUALS: Record<Language, { document: string }> = {
  om: { document: 'BruClinic_User_Manual_AfaanOromoo.docx' },
  am: { document: 'BruClinic_User_Manual_Amharic.docx' },
  en: { document: 'BruClinic_User_Manual_English.docx' },
};

type SocialPlatform = 'telegram' | 'facebook' | 'linkedin' | 'github';
interface DeveloperProfile {
  name: string;
  photo: string;
  phone: string;
  email: string;
  links: Partial<Record<SocialPlatform, string>>;
}

const DEVELOPERS: DeveloperProfile[] = [
  {
    name: 'Amanuel Solomon',
    photo: '/developers/amanuel-solomon.png',
    phone: '+251 919 231 519',
    email: 'solomonamanuel66@gmail.com',
    links: {
      telegram: 'https://t.me/amancil',
      facebook: 'https://facebook.com/aman.amani.568632/',
      linkedin: 'https://www.linkedin.com/in/amanibluz/',
      github: 'https://github.com/AMANI-BLU/',
    },
  },
  { name: 'Kusse Halgete', photo: '/developers/kusse-halgete.jpg', phone: '+251 96 288 0743', email: 'ilmahalgete@gmail.com', links: {} },
];

const SOCIAL_PLATFORMS: Array<{ id: SocialPlatform; label: string }> = [
  { id: 'telegram', label: 'Telegram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'github', label: 'GitHub' },
];

function SocialMark({ platform }: { platform: SocialPlatform }) {
  if (platform === 'telegram') return <Send size={15} aria-hidden="true" />;
  if (platform === 'facebook') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.8 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2H7.6V13h2.8v8z" /></svg>;
  if (platform === 'linkedin') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 7.8a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM3.7 9.2h3v11h-3zM9 9.2h2.9v1.5h.1a3.2 3.2 0 0 1 2.9-1.7c3.1 0 3.7 2 3.7 4.6v6.6h-3v-5.8c0-1.4 0-3.1-1.9-3.1s-2.1 1.5-2.1 3v5.9H9z" /></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.3.8-.6v-2.1c-3.1.7-3.8-1.3-3.8-1.3-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 .1.8 2.7 3.8 1.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.3-5.1-5.6 0-1.2.4-2.2 1.2-3-.1-.3-.5-1.4.1-2.9 0 0 1-.3 3.1 1.2a10.7 10.7 0 0 1 5.6 0c2.1-1.5 3.1-1.2 3.1-1.2.6 1.5.2 2.6.1 2.9.8.8 1.2 1.8 1.2 3 0 4.3-2.6 5.3-5.1 5.6.4.3.8 1 .8 2v2.2c0 .3.2.7.8.6A11.1 11.1 0 0 0 12 .9Z" /></svg>;
}

function DeveloperCard({ profile }: { profile: DeveloperProfile }) {
  const { t } = useLanguage();
  return (
    <article className="card card-outline card-primary settings-card help-developer-card">
      <img className="help-developer-photo" src={profile.photo} alt={profile.name} />
      <div className="help-developer-copy">
        <h3>{profile.name}</h3>
        <p>{t('BruClinic developer')}</p>
        <div className="help-developer-contact">
          <a href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`}><Phone size={13} aria-hidden="true" />{profile.phone}</a>
          <a href={`mailto:${profile.email}`}><Mail size={13} aria-hidden="true" />{profile.email}</a>
        </div>
        <div className="help-developer-socials" aria-label={`${profile.name} social profiles`}>
          {SOCIAL_PLATFORMS.map(platform => {
            const url = profile.links[platform.id];
            const icon = <SocialMark platform={platform.id} />;
            return url ? (
              <a key={platform.id} className={`help-social-link help-social-${platform.id}`} href={url} target="_blank" rel="noreferrer" aria-label={`${profile.name} on ${platform.label}`} title={platform.label}>
                {icon}
              </a>
            ) : (
              <span key={platform.id} className={`help-social-link help-social-${platform.id} is-unlinked`} aria-label={`${platform.label} profile link not provided`} title={`${platform.label} profile link not provided`}>
                {icon}
              </span>
            );
          })}
        </div>
      </div>
    </article>
  );
}

export default function HelpSupport() {
  const { t, language } = useLanguage();
  const [manualLanguage, setManualLanguage] = useState<Language>(language);
  useEffect(() => setManualLanguage(language), [language]);

  const selectedManual = MANUALS[manualLanguage];

  return (
    <div className="settings-page help-support-page">
      <div className="page-header settings-page-header">
        <div>
          <h1 className="page-title">{t('Help & Support')}</h1>
          <p className="page-subtitle">{t('Guides and contact details for BruClinic staff.')}</p>
        </div>
      </div>

      <section className="help-developers-section">
        <div className="help-section-heading"><h2>{t('Developers')}</h2><p>{t('Contact developers')}</p></div>
        <div className="help-developer-grid">
          {DEVELOPERS.map(profile => <DeveloperCard key={profile.name} profile={profile} />)}
        </div>
      </section>

      <div className="help-support-grid">
        <section className="card card-outline card-primary settings-card help-contact-card">
          <div className="settings-card-heading">
            <div className="settings-icon settings-icon-blue"><LifeBuoy size={18} /></div>
            <div><h2>{t('Developer project')}</h2><p>{t('Open the BruClinic project page to reach the development team.')}</p></div>
          </div>
          <a className="btn btn-primary btn-sm help-contact-link" href="https://github.com/AMANI-BLU/BRUCLINIC" target="_blank" rel="noreferrer">
            <LifeBuoy size={15} /> {t('BruClinic project page')} <ExternalLink size={13} />
          </a>
          <div className="help-clinic-contact"><Mail size={15} /><span><strong>{t('Clinic contact')}</strong><a href="mailto:clinic@boru.edu.et">clinic@boru.edu.et</a></span></div>
        </section>

        <section className="card card-outline card-success settings-card help-manual-download-card">
          <div className="settings-card-heading">
            <div className="settings-icon settings-icon-green"><BookOpen size={18} /></div>
            <div><h2>{t('User manual')}</h2><p>{t('Read the staff guide below or download a copy for offline use.')}</p></div>
          </div>
          <a className="btn btn-secondary btn-sm help-download-link" href={`/manuals/${selectedManual.document}`} download>
            <Download size={15} /> {t('Download selected manual')} · {LANGUAGE_OPTIONS.find(option => option.code === manualLanguage)?.nativeName}
          </a>
        </section>
      </div>

      <section className="card admin-card help-manual-card">
        <div className="card-header help-manual-header">
          <div><h2><BookOpen size={17} /> {t('BruClinic staff guide')}</h2><p>{t('Browse the manual here. Use the download button above to save it.')}</p></div>
        </div>
        <div className="help-manual-language-tabs" role="tablist" aria-label={t('Manual language')}>
          {LANGUAGE_OPTIONS.map(option => (
            <button key={option.code} type="button" role="tab" aria-selected={manualLanguage === option.code}
              className={`btn btn-sm ${manualLanguage === option.code ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setManualLanguage(option.code)}>
              {option.nativeName}
            </button>
          ))}
        </div>
        <iframe className="help-manual-preview" key={manualLanguage} src={`/manuals/${manualLanguage}.html`} title={`${LANGUAGE_OPTIONS.find(option => option.code === manualLanguage)?.nativeName} ${t('BruClinic staff guide')}`} />
      </section>
    </div>
  );
}
