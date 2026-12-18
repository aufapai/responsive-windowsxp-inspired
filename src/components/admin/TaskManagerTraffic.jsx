import React, { useState } from 'react';
import { trafficStore } from '../../utils/adminStore';

const LedMeter = ({ percent = 0, label = '', valueText = '' }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const totalBars = 14;
  const activeBars = Math.round((clamped / 100) * totalBars);

  return (
    <div className="bg-black border-2 border-[#7F7F7F] shadow-inner p-2.5 flex flex-col items-center justify-between h-36">
      <div className="w-full flex-1 flex flex-col-reverse gap-[2px] px-2">
        {Array.from({ length: totalBars }).map((_, i) => {
          const active = i < activeBars;
          return (
            <div
              key={i}
              className="w-full h-1.5 flex gap-1"
            >
              <span
                className={`flex-1 ${active ? 'bg-[#00FF00]' : 'bg-[#003A00]'}`}
              />
              <span
                className={`flex-1 ${active ? 'bg-[#00FF00]' : 'bg-[#003A00]'}`}
              />
            </div>
          );
        })}
      </div>
      <div className="pt-1.5 text-center font-mono text-[11px] font-bold text-[#00FF00] leading-tight">
        <div>{valueText || `${clamped}%`}</div>
        {label && <div className="text-[9px] text-[#00C800]">{label}</div>}
      </div>
    </div>
  );
};

const OscilloscopeChart = ({ data = [], valueKey = 'views', label = '' }) => {
  const width = 460;
  const height = 136;
  const points = data.length > 0 ? data : [{ date: 'Now', [valueKey]: 0 }];
  const maxVal = Math.max(...points.map((d) => Number(d[valueKey]) || 0), 1);

  const coords = points.map((d, idx) => {
    const x = points.length === 1 ? width - 8 : (idx / (points.length - 1)) * (width - 12) + 6;
    const y = height - 10 - ((Number(d[valueKey]) || 0) / maxVal) * (height - 22);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const secondaryCoords = points.map((d, idx) => {
    const x = points.length === 1 ? width - 8 : (idx / (points.length - 1)) * (width - 12) + 6;
    const y = height - 10 - (((Number(d[valueKey]) || 0) * 0.45) / maxVal) * (height - 22);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  return (
    <div className="bg-black border-2 border-[#7F7F7F] shadow-inner p-1.5">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-32 block"
        role="img"
        aria-label={label || 'Traffic history graph'}
      >
        {/* Classic Task Manager Dark Green Grid */}
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={`v-${i}`}
            x1={(i + 1) * (width / 13)}
            y1={0}
            x2={(i + 1) * (width / 13)}
            y2={height}
            stroke="#004C00"
            strokeWidth="1"
          />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <line
            key={`h-${i}`}
            x1={0}
            y1={(i + 1) * (height / 6)}
            x2={width}
            y2={(i + 1) * (height / 6)}
            stroke="#004C00"
            strokeWidth="1"
          />
        ))}
        <polyline
          fill="none"
          stroke="#FF3B30"
          strokeWidth="1.5"
          points={secondaryCoords.join(' ')}
        />
        <polyline
          fill="none"
          stroke="#00FF00"
          strokeWidth="2"
          points={coords.join(' ')}
        />
      </svg>
    </div>
  );
};

const TaskManagerTraffic = ({
  stats,
  onRefresh,
  floating = true,
  minimized = false,
  onMinimize,
  onClose,
}) => {
  const [tmTab, setTmTab] = useState('performance'); // 'performance' | 'networking' | 'pages'
  const [ipFilter, setIpFilter] = useState('');
  const [clearing, setClearing] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [pos, setPos] = useState(() => ({
    x: typeof window !== 'undefined' ? Math.max(16, Math.round((window.innerWidth - 860) / 2)) : 60,
    y: 44,
  }));
  const [dragging, setDragging] = useState(false);
  const dragOffset = React.useRef({ x: 0, y: 0 });

  React.useEffect(() => {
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
    if (maximized || !floating) return;
    if (e.target.closest('button')) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    dragOffset.current = { x: clientX - pos.x, y: clientY - pos.y };
    setDragging(true);
  };

  if (minimized) return null;

  const devices = stats?.devices || { desktop: 0, mobile: 0, tablet: 0 };
  const totalDevices = (devices.desktop || 0) + (devices.mobile || 0) + (devices.tablet || 0) || 1;
  const desktopPct = Math.round(((devices.desktop || 0) / totalDevices) * 100);
  const mobilePct = Math.round((((devices.mobile || 0) + (devices.tablet || 0)) / totalDevices) * 100);
  const todaySharePct =
    stats?.totalViews > 0 ? Math.min(100, Math.round((stats.todayViews / stats.totalViews) * 100)) : 0;

  const recentVisits = Array.isArray(stats?.recentVisits) ? stats.recentVisits : [];
  const filteredVisits = recentVisits.filter((v) => {
    const q = ipFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      String(v.ip_address || '').toLowerCase().includes(q) ||
      String(v.page || '').toLowerCase().includes(q) ||
      String(v.country || '').toLowerCase().includes(q) ||
      String(v.device_type || '').toLowerCase().includes(q)
    );
  });

  const handleClear = async () => {
    if (!window.confirm('Clear all recorded traffic & IP history from Neon Postgres?')) return;
    setClearing(true);
    await trafficStore.clear();
    setClearing(false);
    if (onRefresh) onRefresh();
  };

  return (
    <div
      style={
        floating && !maximized
          ? { left: `${pos.x}px`, top: `${pos.y}px` }
          : undefined
      }
      className={`${
        floating
          ? maximized
            ? 'fixed inset-3 bottom-14 z-[90] flex flex-col'
            : 'fixed z-[90] w-[calc(100vw-24px)] max-w-4xl max-h-[calc(100vh-80px)] flex flex-col'
          : 'relative flex flex-col'
      } bg-[#D4D0C8] text-[#102038] border-2 border-[#0A3A94] shadow-[0_18px_45px_rgba(0,0,0,0.45)] rounded-t-lg rounded-b-sm overflow-hidden font-sans`}
    >
      {/* Classic Draggable Task Manager Titlebar */}
      <div
        onMouseDown={startDrag}
        onTouchStart={startDrag}
        className={`xp-titlebar px-3 py-1.5 flex items-center justify-between gap-2 select-none shrink-0 ${
          floating && !maximized ? 'cursor-move' : ''
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <img src="/icons/xp/Performance.png" alt="" className="w-4 h-4 object-contain shrink-0" />
          <span className="font-display font-bold text-xs sm:text-sm text-white truncate">
            Windows Task Manager (Traffic &amp; IP Monitor)
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onRefresh && onRefresh()}
            className="px-2.5 py-0.5 rounded bg-white/20 hover:bg-white/30 text-white text-[11px] font-semibold border border-white/40 mr-1"
          >
            Refresh
          </button>
          {onMinimize && (
            <button
              type="button"
              onClick={onMinimize}
              title="Minimize to Taskbar"
              aria-label="Minimize Task Manager"
              className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110"
            >
              <img src="/icons/controls/win-minimize.png" alt="Minimize" className="w-full h-full object-contain" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMaximized((m) => !m)}
            title={maximized ? 'Restore Down' : 'Maximize'}
            aria-label={maximized ? 'Restore Down Task Manager' : 'Maximize Task Manager'}
            className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110"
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
              title="Close Task Manager"
              aria-label="Close Task Manager"
              className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110"
            >
              <img src="/icons/controls/win-close.png" alt="Close" className="w-full h-full object-contain" />
            </button>
          )}
        </div>
      </div>

      {/* Classic Menu Bar */}
      <div className="px-3 py-1 bg-[#ECE9D8] border-b border-[#ACA899] flex items-center justify-between text-xs text-[#102038]">
        <div className="flex items-center gap-4">
          <span>File</span>
          <span>Options</span>
          <span>View</span>
          <span>Help</span>
        </div>
        <button
          type="button"
          onClick={handleClear}
          disabled={clearing}
          className="text-[11px] text-[#A62116] font-semibold hover:underline disabled:opacity-50"
        >
          {clearing ? 'Clearing...' : 'Clear Traffic Log'}
        </button>
      </div>

      {/* Task Manager Tabs */}
      <div className="px-3 pt-2.5 bg-[#ECE9D8] border-b border-[#ACA899] flex items-end gap-1">
        {[
          { id: 'performance', label: 'Performance' },
          { id: 'networking', label: `Networking & IPs (${recentVisits.length})` },
          { id: 'pages', label: 'Top Pages & Referrers' },
        ].map((tab) => {
          const active = tmTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTmTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-t border border-b-0 transition-colors ${
                active
                  ? 'bg-[#D4D0C8] text-[#102038] border-[#808080] -mb-px pb-2'
                  : 'bg-[#C4C0B6] text-[#3E5370] border-[#999999] hover:bg-[#DDD9D0]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="p-3 sm:p-4 space-y-4 bg-[#D4D0C8] overflow-y-auto flex-1">
        {tmTab === 'performance' && (
          <>
            {/* Row 1: Today Share Gauge + Daily Traffic History */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <fieldset className="md:col-span-3 border border-[#808080] p-2.5 bg-[#D4D0C8]">
                <legend className="px-1 text-[11px] font-semibold text-[#102038]">Today Share</legend>
                <LedMeter percent={todaySharePct} valueText={`${stats?.todayViews || 0} hits`} label={`${todaySharePct}% of total`} />
              </fieldset>
              <fieldset className="md:col-span-9 border border-[#808080] p-2.5 bg-[#D4D0C8]">
                <legend className="px-1 text-[11px] font-semibold text-[#102038]">
                  Daily Page Views History (Last 14 Days)
                </legend>
                <OscilloscopeChart data={stats?.dailyViews || []} valueKey="views" label="Daily traffic history" />
              </fieldset>
            </div>

            {/* Row 2: Device Mix Gauge + Device Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <fieldset className="md:col-span-3 border border-[#808080] p-2.5 bg-[#D4D0C8]">
                <legend className="px-1 text-[11px] font-semibold text-[#102038]">Desktop Ratio</legend>
                <LedMeter percent={desktopPct} valueText={`${desktopPct}%`} label={`Mobile ${mobilePct}%`} />
              </fieldset>
              <fieldset className="md:col-span-9 border border-[#808080] p-3 bg-[#D4D0C8] flex flex-col justify-between gap-3">
                <legend className="px-1 text-[11px] font-semibold text-[#102038]">
                  Device Breakdown (Desktop vs Mobile vs Tablet)
                </legend>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[
                    { name: 'Desktop', count: devices.desktop || 0, pct: desktopPct, color: '#00AA00' },
                    { name: 'Mobile', count: devices.mobile || 0, pct: Math.round(((devices.mobile || 0) / totalDevices) * 100), color: '#0E6FE8' },
                    { name: 'Tablet', count: devices.tablet || 0, pct: Math.round(((devices.tablet || 0) / totalDevices) * 100), color: '#D97706' },
                  ].map((d) => (
                    <div key={d.name} className="bg-[#ECE9D8] border border-[#808080] p-2.5 space-y-1">
                      <div className="text-[11px] font-bold text-[#3E5370]">{d.name}</div>
                      <div className="font-mono text-lg font-extrabold text-[#102038]">{d.pct}%</div>
                      <div className="font-mono text-[11px] text-[#3E5370]">{d.count} visits</div>
                      <div className="h-1.5 bg-[#B8B4A8] overflow-hidden">
                        <div className="h-full" style={{ width: `${d.pct}%`, backgroundColor: d.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </fieldset>
            </div>

            {/* Bottom 4 Task Manager Metric Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <fieldset className="border border-[#808080] p-3 bg-[#D4D0C8] text-xs space-y-1.5">
                <legend className="px-1 text-[11px] font-semibold">Totals</legend>
                <div className="flex justify-between"><span>All Time Views</span><span className="font-mono font-bold">{stats?.totalViews || 0}</span></div>
                <div className="flex justify-between"><span>Today Views</span><span className="font-mono font-bold">{stats?.todayViews || 0}</span></div>
                <div className="flex justify-between"><span>Last 7 Days</span><span className="font-mono font-bold">{stats?.weekViews || 0}</span></div>
                <div className="flex justify-between"><span>Last 30 Days</span><span className="font-mono font-bold">{stats?.monthViews || 0}</span></div>
              </fieldset>

              <fieldset className="border border-[#808080] p-3 bg-[#D4D0C8] text-xs space-y-1.5">
                <legend className="px-1 text-[11px] font-semibold">Network &amp; Visitors</legend>
                <div className="flex justify-between"><span>Unique IP Addresses</span><span className="font-mono font-bold">{stats?.uniqueIps || 0}</span></div>
                <div className="flex justify-between"><span>Recent Tracked Hits</span><span className="font-mono font-bold">{recentVisits.length}</span></div>
                <div className="flex justify-between"><span>Top Page</span><span className="font-mono font-bold truncate max-w-[180px]">{stats?.pageViews?.[0]?.page || '/'}</span></div>
                <div className="flex justify-between"><span>Top Source</span><span className="font-mono font-bold truncate max-w-[180px]">{stats?.referrers?.[0]?.source || 'Direct'}</span></div>
              </fieldset>
            </div>
          </>
        )}

        {tmTab === 'networking' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={ipFilter}
                onChange={(e) => setIpFilter(e.target.value)}
                placeholder="Filter by IP, country, device, or page..."
                className="px-3 py-1.5 bg-white border border-[#808080] text-xs text-[#102038] w-full sm:w-72"
              />
              <span className="font-mono text-[11px] text-[#3E5370]">
                Showing {filteredVisits.length} recent visitor events
              </span>
            </div>

            <div className="bg-white border border-[#808080] overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#ECE9D8] border-b border-[#808080] sticky top-0">
                  <tr>
                    <th className="px-3 py-2 font-semibold">IP Address</th>
                    <th className="px-3 py-2 font-semibold">Location</th>
                    <th className="px-3 py-2 font-semibold">Device</th>
                    <th className="px-3 py-2 font-semibold">Page</th>
                    <th className="px-3 py-2 font-semibold">Screen</th>
                    <th className="px-3 py-2 font-semibold">Referrer</th>
                    <th className="px-3 py-2 font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2D8]">
                  {filteredVisits.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-3 py-8 text-center text-[#52524C]">
                        No IP visitor events recorded yet. Visit pages on the live site to see live telemetry.
                      </td>
                    </tr>
                  ) : (
                    filteredVisits.map((v, i) => (
                      <tr key={v.id || i} className="hover:bg-[#EEF4FF]">
                        <td className="px-3 py-1.5 font-mono font-semibold text-[#0E55CC] whitespace-nowrap">
                          {v.ip_address || 'unknown'}
                        </td>
                        <td className="px-3 py-1.5 whitespace-nowrap">
                          {[v.city, v.country].filter(Boolean).join(', ') || '-'}
                        </td>
                        <td className="px-3 py-1.5 font-mono uppercase text-[11px]">
                          {v.device_type || 'desktop'}
                        </td>
                        <td className="px-3 py-1.5 font-mono truncate max-w-[180px]">{v.page}</td>
                        <td className="px-3 py-1.5 font-mono text-[11px]">{v.screen_size || '-'}</td>
                        <td className="px-3 py-1.5 truncate max-w-[150px]">{v.referrer || 'Direct'}</td>
                        <td className="px-3 py-1.5 font-mono text-[11px] whitespace-nowrap">
                          {v.created_at ? new Date(v.created_at).toLocaleString() : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tmTab === 'pages' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <fieldset className="border border-[#808080] p-3 bg-[#ECE9D8] space-y-2">
              <legend className="px-1 text-[11px] font-semibold">Top Pages</legend>
              {(stats?.pageViews || []).length === 0 ? (
                <p className="text-xs text-[#52524C]">No page views yet.</p>
              ) : (
                stats.pageViews.map((pv, i) => (
                  <div key={i} className="flex items-center justify-between text-xs border-b border-[#D4D0C8] pb-1">
                    <span className="font-mono truncate max-w-[240px]">{i + 1}. {pv.page}</span>
                    <span className="font-mono font-bold">{pv.views}</span>
                  </div>
                ))
              )}
            </fieldset>

            <fieldset className="border border-[#808080] p-3 bg-[#ECE9D8] space-y-2">
              <legend className="px-1 text-[11px] font-semibold">Top Referrers</legend>
              {(stats?.referrers || []).length === 0 ? (
                <p className="text-xs text-[#52524C]">No referrer data yet.</p>
              ) : (
                stats.referrers.map((r, i) => (
                  <div key={i} className="flex items-center justify-between text-xs border-b border-[#D4D0C8] pb-1">
                    <span className="truncate max-w-[240px]">{i + 1}. {r.source}</span>
                    <span className="font-mono font-bold">{r.views}</span>
                  </div>
                ))
              )}
            </fieldset>
          </div>
        )}
      </div>

      {/* Classic Task Manager Status Bar */}
      <div className="px-3 py-1.5 bg-[#ECE9D8] border-t border-[#ACA899] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#102038]">
        <span>Total Visits: {stats?.totalViews || 0}</span>
        <span>Today: {stats?.todayViews || 0}</span>
        <span>Unique IPs: {stats?.uniqueIps || 0}</span>
        <span>Desktop: {desktopPct}% | Mobile: {mobilePct}%</span>
      </div>
    </div>
  );
};

export default TaskManagerTraffic;
