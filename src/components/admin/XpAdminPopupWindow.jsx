import React, { useEffect, useRef, useState } from 'react';

const XpAdminPopupWindow = ({
  title = 'Untitled - Notepad',
  icon = '/icons/xp/Notepad.png',
  defaultWidth = 920,
  minimized = false,
  zIndex = 115,
  onFocus,
  onMinimize,
  onClose,
  menuItems = ['File', 'Edit', 'Format', 'View', 'Help'],
  statusLeft = 'Ready',
  statusRight = 'UTF-8',
  children,
}) => {
  const [maximized, setMaximized] = useState(false);
  const [pos, setPos] = useState(() => ({
    x: typeof window !== 'undefined' ? Math.max(12, Math.round((window.innerWidth - defaultWidth) / 2)) : 48,
    y: 36,
  }));
  const [dragging, setDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      setPos({
        x: Math.max(0, Math.min(window.innerWidth - 220, clientX - dragOffset.current.x)),
        y: Math.max(0, Math.min(window.innerHeight - 90, clientY - dragOffset.current.y)),
      });
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [dragging]);

  const startDrag = (e) => {
    onFocus?.();
    if (maximized) return;
    if (e.target.closest('button')) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    dragOffset.current = { x: clientX - pos.x, y: clientY - pos.y };
    setDragging(true);
  };

  if (minimized) return null;

  const style = maximized
    ? { left: 8, top: 8, right: 8, bottom: 52, zIndex }
    : {
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        width: `min(calc(100vw - 16px), ${defaultWidth}px)`,
        maxHeight: 'calc(100vh - 70px)',
        zIndex,
      };

  return (
    <div
      style={style}
      onMouseDown={() => onFocus?.()}
      className="fixed xp-window overflow-hidden shadow-2xl border-2 border-[#0831D9] flex flex-col bg-[#0F1B33] text-white"
    >
      {/* Draggable Luna Blue Titlebar */}
      <div
        onMouseDown={startDrag}
        onTouchStart={startDrag}
        className="xp-titlebar px-3 py-1.5 flex items-center justify-between gap-2 select-none cursor-move shrink-0"
      >
        <div className="flex items-center gap-2 min-w-0">
          <img src={icon} alt="" className="w-4 h-4 object-contain shrink-0" />
          <span className="font-display font-bold text-xs sm:text-sm text-white truncate">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {onMinimize && (
            <button
              type="button"
              onClick={onMinimize}
              title="Minimize to Taskbar"
              aria-label="Minimize window"
              className="w-[21px] h-[21px] rounded-[4px] overflow-hidden hover:brightness-110"
            >
              <img src="/icons/controls/win-minimize.png" alt="Minimize" className="w-full h-full object-contain" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMaximized((m) => !m)}
            title={maximized ? 'Restore' : 'Maximize'}
            aria-label={maximized ? 'Restore window' : 'Maximize window'}
            className="w-[21px] h-[21px] rounded-[4px] overflow-hidden hover:brightness-110"
          >
            <img
              src={maximized ? '/icons/controls/win-restore.png' : '/icons/controls/win-maximize.png'}
              alt={maximized ? 'Restore' : 'Maximize'}
              className="w-full h-full object-contain"
            />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close"
              aria-label="Close window"
              className="w-[21px] h-[21px] rounded-[4px] overflow-hidden hover:brightness-110"
            >
              <img src="/icons/controls/win-close.png" alt="Close" className="w-full h-full object-contain" />
            </button>
          )}
        </div>
      </div>

      {/* Classic Notepad Menu Bar */}
      {menuItems && menuItems.length > 0 && (
        <div className="px-3 py-1 bg-[#ECE9D8] text-[#102038] border-b border-[#ACA899] flex items-center gap-4 text-xs select-none shrink-0">
          {menuItems.map((item) => (
            <span key={item} className="hover:underline cursor-default">
              {item}
            </span>
          ))}
        </div>
      )}

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#0F1B33]">
        {children}
      </div>

      {/* Classic Status Bar */}
      <div className="px-3 py-1 bg-[#ECE9D8] text-[#102038] border-t border-[#ACA899] flex items-center justify-between text-[11px] font-mono shrink-0">
        <span className="truncate">{statusLeft}</span>
        <span className="shrink-0 pl-3">{statusRight}</span>
      </div>
    </div>
  );
};

export default XpAdminPopupWindow;
