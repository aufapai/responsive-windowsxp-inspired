import React, { useState } from 'react';
import { messageStore } from '../../utils/adminStore';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { buildWhatsAppDirectUrl, buildTelUrl } from '../../utils/contactLinks';
import XpWindow from '../xp/XpWindow';

const Contact = () => {
  const { settings } = useSiteSettings();
  const branding = settings?.branding || {};
  const seoGeo = settings?.seoGeo || {};
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const ownerWaUrl = buildWhatsAppDirectUrl(seoGeo.whatsappNumber || '');
  const ownerTelUrl = buildTelUrl(seoGeo.whatsappNumber || seoGeo.phoneDisplay || '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus('error');
      setErrorMsg('Please fill in your name, email, and message before sending.');
      return;
    }

    setStatus('submitting');
    setErrorMsg('');

    try {
      const res = await messageStore.send(formData);
      if (res.success || res.status === 'success') {
        setStatus('success');
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        setStatus('error');
        setErrorMsg(res.error || 'Failed to send message. Please try again or reach out via email.');
      }
    } catch {
      setStatus('error');
      setErrorMsg('Network connection error.');
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  return (
    <section id="contact" className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <XpWindow
          title={`${branding.siteName || 'MyPortfolio_OS'} Messenger - Send a Direct Message`}
          subtitle="Online"
          windowKey="contact"
          helpText="Messages submitted here are saved directly into your Neon Postgres Inbox in Control Panel (/admin)."
          menuItems={['File', 'Contacts', 'Actions', 'Help']}
          statusLeft="Messages saved to Neon Postgres Inbox"
          statusRight={seoGeo.email || 'hello@your-domain.com'}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Contact Card */}
            <div className="lg:col-span-5 p-6 sm:p-8 bg-elevated border-b lg:border-b-0 lg:border-r border-line space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src={branding.avatarUrl || '/icons/xp/User Accounts.png'}
                  alt={branding.ownerName || 'Your Name'}
                  className="w-16 h-16 rounded-md object-cover object-top border-2 border-accent"
                />
                <div>
                  <h2 className="font-display font-extrabold text-xl text-ink">
                    {branding.ownerName || 'Your Name'}
                  </h2>
                  <p className="text-xs font-mono text-accent font-semibold">
                    {branding.locationLabel || 'Your City, Country'}
                  </p>
                </div>
              </div>

              <p className="text-sm text-muted leading-relaxed">
                Open to discussions around B2B business development, CRM and workflow systems,
                digital marketing campaigns, HR advisory, and brand identity design.
              </p>

              <div className="space-y-2 text-sm pt-2 border-t border-line">
                <div>
                  <span className="font-mono text-xs text-muted block">EMAIL</span>
                  <a
                    href={`mailto:${seoGeo.email || 'hello@your-domain.com'}`}
                    className="font-semibold text-accent hover:underline"
                  >
                    {seoGeo.email || 'hello@your-domain.com'}
                  </a>
                </div>
                {(seoGeo.phoneDisplay || seoGeo.whatsappNumber) && (
                  <div>
                    <span className="font-mono text-xs text-muted block">WHATSAPP / PHONE</span>
                    <a
                      href={ownerWaUrl || ownerTelUrl}
                      target={ownerWaUrl ? '_blank' : undefined}
                      rel={ownerWaUrl ? 'noopener noreferrer' : undefined}
                      className="font-semibold text-accent hover:underline"
                    >
                      {seoGeo.phoneDisplay || `+${seoGeo.whatsappNumber}`}
                    </a>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-2">
                  {ownerWaUrl && (
                    <a
                      href={ownerWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aero-btn min-h-[40px] inline-flex items-center px-3.5 py-1.5 text-xs font-bold"
                    >
                      WhatsApp
                    </a>
                  )}
                  {ownerTelUrl && (
                    <a
                      href={ownerTelUrl}
                      className="aero-btn-secondary min-h-[40px] inline-flex items-center px-3.5 py-1.5 text-xs font-semibold"
                    >
                      Call
                    </a>
                  )}
                  {seoGeo.linkedinUrl && (
                    <a
                      href={seoGeo.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aero-btn-secondary min-h-[40px] inline-flex items-center px-3.5 py-1.5 text-xs font-semibold"
                    >
                      LinkedIn
                    </a>
                  )}
                  {seoGeo.instagramUrl && (
                    <a
                      href={seoGeo.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aero-btn-secondary min-h-[40px] inline-flex items-center px-3.5 py-1.5 text-xs font-semibold"
                    >
                      Instagram
                    </a>
                  )}
                  {seoGeo.linktreeUrl && (
                    <a
                      href={seoGeo.linktreeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aero-btn-secondary min-h-[40px] inline-flex items-center px-3.5 py-1.5 text-xs font-semibold"
                    >
                      Linktree
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right Message Form */}
            <div className="lg:col-span-7 p-6 sm:p-8 bg-surface">
              {status === 'success' ? (
                <div className="py-8 space-y-4">
                  <div className="font-mono text-xs font-bold text-accent">MESSAGE DELIVERED</div>
                  <h3 className="font-display font-bold text-2xl text-ink">
                    Your message has been received.
                  </h3>
                  <p className="text-sm text-muted">
                    Thank you for reaching out. I will reply via the email address you provided.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="aero-btn-secondary min-h-[40px] px-4 py-2 text-xs font-bold"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                  {status === 'error' && (
                    <div
                      role="alert"
                      className="p-3 rounded border border-red-500/60 bg-red-500/10 text-sm text-ink"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="block font-mono text-xs text-muted mb-1.5">
                        NAME
                      </label>
                      <input
                        type="text"
                        id="name"
                        value={formData.name}
                        onChange={handleChange}
                        disabled={status === 'submitting'}
                        placeholder="Your name"
                        className="w-full min-h-[42px] rounded bg-elevated border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-accent"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block font-mono text-xs text-muted mb-1.5">
                        EMAIL
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={status === 'submitting'}
                        placeholder="you@domain.com"
                        className="w-full min-h-[42px] rounded bg-elevated border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-accent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="phone" className="block font-mono text-xs text-muted mb-1.5">
                        WHATSAPP / PHONE
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        disabled={status === 'submitting'}
                        placeholder="+62 812-3456-7890 / 0812..."
                        className="w-full min-h-[42px] rounded bg-elevated border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-accent"
                      />
                    </div>
                    <div>
                      <label htmlFor="subject" className="block font-mono text-xs text-muted mb-1.5">
                        SUBJECT (OPTIONAL)
                      </label>
                      <input
                        type="text"
                        id="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        disabled={status === 'submitting'}
                        placeholder="Project / Collaboration / Inquiry"
                        className="w-full min-h-[42px] rounded bg-elevated border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-accent"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block font-mono text-xs text-muted mb-1.5">
                      MESSAGE
                    </label>
                    <textarea
                      id="message"
                      rows="4"
                      value={formData.message}
                      onChange={handleChange}
                      disabled={status === 'submitting'}
                      placeholder="Tell me about your project, operations workflow, or collaboration..."
                      className="w-full rounded bg-elevated border border-line px-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-accent resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'submitting'}
                    className="aero-btn min-h-[44px] px-6 py-2.5 text-sm font-bold disabled:opacity-60"
                  >
                    {status === 'submitting' ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </XpWindow>
      </div>
    </section>
  );
};

export default Contact;
