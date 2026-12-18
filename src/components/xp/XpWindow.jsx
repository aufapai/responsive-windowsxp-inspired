import React, { useState, useEffect } from 'react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const XpWindow = ({
  title,
  subtitle = '',
  icon = '',
  windowKey = '',
  helpText = '',
  menuItems = ['File', 'Edit', 'View', 'Help'],
  statusLeft = '',
  statusRight = '',
  collapsible = true,
  defaultCollapsed = false,
  className = '',
  bodyClassName = '',
  children,
}) => {
  const { settings } = useSiteSettings();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [maximized, setMaximized] = useState(false);
  const [closed, setClosed] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const resolvedIcon =
    icon ||
    (windowKey && settings?.panelIcons?.[windowKey]) ||
    '/icons/xp/Application Window.png';

  useEffect(() => {
    if (!maximized) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMaximized(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [maximized]);

  if (closed) {
    return (
      <div className={`xp-window px-3 py-2 flex items-center justify-between gap-3 ${className}`}>
        <div className="flex items-center gap-2 min-w-0">
          <img src={resolvedIcon} alt="" className="w-4 h-4 object-contain shrink-0" />
          <span className="font-display font-bold text-xs text-ink truncate">
            {title} (Closed)
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setClosed(false);
            setCollapsed(false);
          }}
          className="aero-btn px-3 py-1 text-xs font-bold shrink-0"
        >
          Reopen Window
        </button>
      </div>
    );
  }

  const windowShell = (
    <div
      className={`xp-window overflow-hidden flex flex-col ${
        maximized ? 'fixed inset-2 sm:inset-5 z-50 max-h-[calc(100vh-56px)]' : className
      }`}
    >
      {/* XP Luna Blue Titlebar */}
      <div className="xp-titlebar px-3 py-2 flex items-center justify-between gap-2 select-none shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <img
            src={resolvedIcon}
            alt=""
            className="w-4 h-4 sm:w-[18px] sm:h-[18px] object-contain shrink-0 drop-shadow-sm"
            aria-hidden="true"
          />
          <span className="font-display font-bold text-xs sm:text-sm text-white truncate drop-shadow-sm">
            {title}
          </span>
          {subtitle && (
            <span className="hidden sm:inline font-mono text-[11px] text-white/80 truncate">
              ({subtitle})
            </span>
          )}
        </div>

        {/* 1:1 Glossy XP Luna Window Control Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          {helpText && (
            <button
              type="button"
              onClick={() => setShowHelp((prev) => !prev)}
              aria-label={`Help for ${title}`}
              title="Window Help"
              className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110 active:scale-95 transition-transform"
            >
              <img src="/icons/controls/win-help.png" alt="Help" className="w-full h-full object-contain" />
            </button>
          )}
          {collapsible && (
            <button
              type="button"
              onClick={() => {
                setMaximized(false);
                setCollapsed((prev) => !prev);
              }}
              aria-label={collapsed ? `Restore ${title}` : `Minimize ${title}`}
              title={collapsed ? 'Restore window' : 'Minimize window'}
              className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110 active:scale-95 transition-transform"
            >
              <img src="/icons/controls/win-minimize.png" alt="Minimize" className="w-full h-full object-contain" />
            </button>
          )}
          {collapsible && (
            <button
              type="button"
              onClick={() => {
                setCollapsed(false);
                setMaximized((prev) => !prev);
              }}
              aria-label={maximized ? `Restore Down ${title}` : `Maximize ${title}`}
              title={maximized ? 'Restore Down' : 'Maximize'}
              className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110 active:scale-95 transition-transform"
            >
              <img
                src={maximized ? '/icons/controls/win-restore.png' : '/icons/controls/win-maximize.png'}
                alt={maximized ? 'Restore Down' : 'Maximize'}
                className="w-full h-full object-contain"
              />
            </button>
          )}
          {collapsible && (
            <button
              type="button"
              onClick={() => {
                setMaximized(false);
                setClosed(true);
              }}
              aria-label={`Close ${title}`}
              title="Close window"
              className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110 active:scale-95 transition-transform"
            >
              <img src="/icons/controls/win-close.png" alt="Close" className="w-full h-full object-contain" />
            </button>
          )}
        </div>
      </div>

      {/* Classic XP Menu Bar */}
      {!collapsed && menuItems && menuItems.length > 0 && (
        <div className="xp-menubar px-3 py-1 flex items-center gap-4 text-xs text-ink/80 select-none overflow-x-auto shrink-0">
          {menuItems.map((item) => (
            <span key={item} className="whitespace-nowrap">
              {item}
            </span>
          ))}
        </div>
      )}

      {/* Contextual Help Banner */}
      {!collapsed && showHelp && helpText && (
        <div className="px-4 py-2.5 bg-[#FFF9DC] dark:bg-[#192E4F] border-b border-line flex items-center justify-between gap-3 text-xs text-ink">
          <span>{helpText}</span>
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            className="font-mono text-[11px] font-bold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Readable Window Body */}
      {!collapsed && (
        <div className={`bg-surface text-ink ${maximized ? 'flex-1 overflow-y-auto' : ''} ${bodyClassName}`}>
          {children}
        </div>
      )}

      {/* Optional Classic Status Bar */}
      {!collapsed && (statusLeft || statusRight) && (
        <div className="xp-menubar border-t border-line border-b-0 px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] font-mono text-muted shrink-0">
          <span className="truncate">{statusLeft}</span>
          <span className="shrink-0">{statusRight}</span>
        </div>
      )}
    </div>
  );

  if (maximized) {
    return (
      <>
        <div
          className="fixed inset-0 bg-black/45 backdrop-blur-[2px] z-40"
          onClick={() => setMaximized(false)}
          aria-hidden="true"
        />
        {windowShell}
      </>
    );
  }

  return windowShell;
};

export default XpWindow;
