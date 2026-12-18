import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const BsodErrorScreen = ({
  code = '404 : 016F : PAGE_NOT_FOUND',
  message = 'The requested route or system module could not be found.',
  onReset = null,
}) => {
  const navigate = useNavigate();

  const handleReturn = () => {
    if (onReset) {
      onReset();
    } else {
      navigate('/', { replace: true });
    }
  };

  const handleHardReset = () => {
    sessionStorage.removeItem('winxp_os_entered');
    if (onReset) {
      onReset();
    }
    window.location.href = '/';
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        handleReturn();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="alert"
      className="fixed inset-0 z-[120] bg-[#0000AA] text-white font-mono flex items-center justify-center p-6 sm:p-12 select-none"
    >
      <div className="w-full max-w-2xl space-y-6 text-sm sm:text-base leading-relaxed">
        <div className="flex justify-center">
          <span className="px-3 py-0.5 bg-[#AAAAAA] text-[#0000AA] font-bold tracking-wide">
            Windows
          </span>
        </div>

        <p>An error has occurred. To continue:</p>

        <p>Press Enter to return to Windows, or</p>

        <p>
          Press CTRL+ALT+DEL or click Reset Desktop below to restart your session.
          If you do this, you will reset any temporary view state.
        </p>

        <p className="text-[#E2E8FF]">Error: {code}</p>

        {message && <p className="text-xs sm:text-sm text-white/85">{message}</p>}

        <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleReturn}
            className="px-4 py-2 border border-white/80 bg-[#0000CC] hover:bg-white hover:text-[#0000AA] text-xs sm:text-sm font-bold transition-colors"
          >
            [Enter] Return to Desktop
          </button>
          <button
            type="button"
            onClick={handleHardReset}
            className="px-4 py-2 border border-white/50 bg-transparent hover:bg-white/15 text-xs sm:text-sm transition-colors"
          >
            Reset Session &amp; Reboot
          </button>
        </div>

        <p className="text-center pt-4">
          Press any key to continue <span className="animate-pulse">_</span>
        </p>
      </div>
    </div>
  );
};

export default BsodErrorScreen;
