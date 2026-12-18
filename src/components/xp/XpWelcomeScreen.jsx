import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSiteSettings } from '../../context/SiteSettingsContext';

function playXpStartupSound(soundUrl = '/audio/xp-startup.mp3') {
  try {
    const audio = new Audio(soundUrl || '/audio/xp-startup.mp3');
    audio.volume = 0.65;
    audio.play().catch(() => {});
  } catch {
    // Ignore audio errors in restricted environments
  }
}

const XpWelcomeScreen = ({
  mode = 'visitor', // 'visitor' | 'admin'
  onEnter,
  onAdminSubmit,
  error = '',
  loading = false,
}) => {
  const { settings } = useSiteSettings();
  const branding = settings?.branding || {};
  const welcome = settings?.welcomeScreen || {};

  const [email, setEmail] = useState(settings?.seoGeo?.email || 'hello@your-domain.com');
  const [password, setPassword] = useState('');
  const [entering, setEntering] = useState(false);

  const logoSrc = branding.welcomeLogoUrl || '/images/xp-logo.png';
  const avatarSrc = branding.avatarUrl || '/icons/xp/User Accounts.png';
  const ownerName = branding.ownerName || "Your Name";
  const ownerRole = branding.ownerRole || 'B2B Business Dev, Systems & Brand';
  const soundEnabled = welcome.soundEnabled !== false;
  const soundUrl = welcome.soundUrl || '/audio/xp-startup.mp3';

  const handleVisitorEnter = (withSound = true) => {
    if (entering) return;
    setEntering(true);
    if (withSound && soundEnabled) playXpStartupSound(soundUrl);
    setTimeout(() => {
      if (onEnter) onEnter();
    }, withSound && soundEnabled ? 650 : 120);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!onAdminSubmit) return;
    const ok = await onAdminSubmit(email, password);
    if (ok && soundEnabled) playXpStartupSound(soundUrl);
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-between select-none transition-opacity duration-500 ${
        entering ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 24% 38%, #7DA2F5 0%, #5A7EDC 38%, #476BCE 72%, #395BBF 100%)',
      }}
    >
      {/* Top XP Navy Header Band */}
      <div
        className="h-16 sm:h-20 w-full shrink-0 border-b-2"
        style={{
          background: 'linear-gradient(180deg, #002F96 0%, #0035A8 100%)',
          borderImage: 'linear-gradient(90deg, #00309C 0%, #FFFFFF 35%, #E68B2C 70%, #00309C 100%) 1',
        }}
      />

      {/* Main Split Center */}
      <div className="flex-1 flex items-center justify-center px-5 sm:px-10 py-8 overflow-y-auto">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-0">
          {/* Left Side: Transparent Windows XP Logo + Instruction */}
          <div className="md:col-span-5 md:pr-10 flex flex-col items-center md:items-end text-center md:text-right space-y-4">
            <div className="flex flex-col items-center md:items-end gap-2">
              <img
                src={logoSrc}
                alt="Windows XP"
                className="h-16 sm:h-24 w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)]"
              />
              <div className="font-display font-extrabold text-xl sm:text-2xl text-white tracking-tight drop-shadow">
                {mode === 'admin'
                  ? welcome.adminTitle || 'MyPortfolio_OS Control Panel'
                  : welcome.title || 'MyPortfolio_OS Portfolio'}
              </div>
            </div>
            <p className="text-sm sm:text-base text-white/95 font-medium drop-shadow-sm max-w-xs">
              {mode === 'admin'
                ? welcome.adminPromptText || 'Type your password to manage Neon Postgres CMS'
                : welcome.promptText || 'To begin, click your user name'}
            </p>
          </div>

          {/* Glowing Vertical Center Divider */}
          <div
            className="hidden md:block md:col-span-1 h-72 w-px mx-auto"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)',
            }}
            aria-hidden="true"
          />

          {/* Right Side: XP User Card */}
          <div className="md:col-span-6 md:pl-6 flex flex-col items-center md:items-start">
            {mode === 'visitor' ? (
              <div className="w-full max-w-md space-y-4">
                <button
                  type="button"
                  onClick={() => handleVisitorEnter(true)}
                  className="w-full text-left p-3 sm:p-4 rounded-xl border border-white/50 shadow-xl flex items-center gap-4 group transition-all hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white"
                  style={{
                    background:
                      'linear-gradient(90deg, #1945A8 0%, #2457C7 55%, rgba(36, 87, 199, 0.25) 100%)',
                  }}
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg border-[3px] border-[#F8D45C] bg-white overflow-hidden shrink-0 shadow-md">
                    <img
                      src={avatarSrc}
                      alt={ownerName}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-bold text-lg sm:text-xl text-white truncate">
                      {ownerName}
                    </div>
                    <div className="text-xs sm:text-sm text-[#D6E4FF] mt-0.5">
                      {entering ? 'Welcome...' : ownerRole}
                    </div>
                    <div className="text-[11px] font-mono text-[#FCE588] mt-1">
                      {entering ? 'Loading Desktop...' : 'Click to log on (with XP startup sound)'}
                    </div>
                  </div>
                  <span
                    className="w-10 h-10 rounded-md border border-white/80 flex items-center justify-center text-white font-extrabold text-lg shrink-0 shadow-md group-hover:scale-105 transition-transform"
                    style={{
                      background: 'linear-gradient(180deg, #6FD048 0%, #3E9D22 55%, #2B7D14 100%)',
                    }}
                    aria-hidden="true"
                  >
                    -&gt;
                  </span>
                </button>

                <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-white/90">
                  <button
                    type="button"
                    onClick={() => handleVisitorEnter(false)}
                    className="underline hover:text-white"
                  >
                    Enter silently (mute sound)
                  </button>
                  <Link
                    to="/admin"
                    onClick={() => sessionStorage.setItem('winxp_os_entered', '1')}
                    className="underline hover:text-white font-mono"
                  >
                    Control Panel (/admin)
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleFormSubmit}
                className="w-full max-w-md p-4 sm:p-5 rounded-xl border border-white/50 shadow-xl space-y-4"
                style={{
                  background:
                    'linear-gradient(90deg, #16409E 0%, #2457C7 70%, rgba(36, 87, 199, 0.45) 100%)',
                }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg border-[3px] border-[#F8D45C] bg-white overflow-hidden shrink-0 shadow-md">
                    <img
                      src={avatarSrc}
                      alt={ownerName}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div>
                      <div className="font-display font-bold text-lg text-white leading-tight">
                        {branding.siteName || 'MyPortfolio_OS'} Admin
                      </div>
                      <label htmlFor="xp-admin-email" className="block text-[11px] text-[#D6E4FF] mt-1">
                        Account email
                      </label>
                      <input
                        id="xp-admin-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full mt-0.5 px-2.5 py-1.5 rounded bg-white text-[#102038] text-xs font-medium border border-[#0B3B96] focus:outline-none focus:ring-2 focus:ring-[#F8D45C]"
                      />
                    </div>

                    <div>
                      <label htmlFor="xp-admin-password" className="block text-xs text-white font-medium">
                        Type your password
                      </label>
                      <div className="mt-1 flex items-center gap-2">
                        <input
                          id="xp-admin-password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Password..."
                          required
                          autoFocus
                          className="flex-1 min-w-0 px-3 py-2 rounded bg-white text-[#102038] text-sm border border-[#0B3B96] focus:outline-none focus:ring-2 focus:ring-[#F8D45C]"
                        />
                        <button
                          type="submit"
                          disabled={loading}
                          aria-label="Sign in to Control Panel CMS"
                          className="w-10 h-10 rounded-md border border-white/85 flex items-center justify-center text-white font-extrabold text-sm shrink-0 shadow-md hover:brightness-110 disabled:opacity-50"
                          style={{
                            background:
                              'linear-gradient(180deg, #6FD048 0%, #3E9D22 55%, #2B7D14 100%)',
                          }}
                        >
                          {loading ? '...' : '->'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-2.5 rounded bg-[#FFF4CE] border border-[#D9822B] text-[#5C2B00] text-xs font-semibold"
                  >
                    {error}
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-[#D6E4FF] pt-1">
                  <span>Synced with Neon Postgres</span>
                  <Link to="/" className="underline hover:text-white">
                    Back to Desktop
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom XP Navy Footer Band */}
      <div
        className="h-14 sm:h-16 w-full shrink-0 border-t-2 px-5 sm:px-10 flex items-center justify-between text-xs text-white/90"
        style={{
          background: 'linear-gradient(180deg, #0035A8 0%, #00267D 100%)',
          borderImage: 'linear-gradient(90deg, #00309C 0%, #E68B2C 40%, #FFFFFF 70%, #00309C 100%) 1',
        }}
      >
        <span className="font-semibold">{branding.siteName || 'MyPortfolio_OS'} Professional (Neon Postgres CMS)</span>
        <span className="hidden sm:inline text-white/75">
          After you log on, you can explore case studies, Microsoft Word blog articles, and CV.
        </span>
      </div>
    </div>
  );
};

export default XpWelcomeScreen;
