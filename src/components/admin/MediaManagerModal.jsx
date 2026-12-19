import React, { useEffect, useState, useCallback } from 'react';
import { mediaStore } from '../../utils/adminStore';
import { formatBytes } from '../../utils/mediaOptimizer';

export const MediaManagerPanel = ({
  onSelect,
  pickerMode = false,
  accept = 'all',
}) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState(accept === 'image' || accept === 'video' ? accept : 'all');
  const [query, setQuery] = useState('');
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    const list = await mediaStore.listMedia(filterType, query);
    setItems(Array.isArray(list) ? list : []);
    setLoading(false);
  }, [filterType, query]);

  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setUploading(true);
    setStatusMsg('');
    let lastUploaded = null;

    for (const file of files) {
      setStatusMsg(`Mengoptimalkan & mengunggah ${file.name}...`);
      const res = await mediaStore.uploadMedia(file, (msg) => setStatusMsg(msg));
      if (res.ok) {
        lastUploaded = res;
        const saved = res.savedPercent ? ` (hemat ${res.savedPercent}%)` : '';
        setStatusMsg(`Berhasil: ${res.filename || file.name} • ${formatBytes(res.sizeBytes || file.size)}${saved}`);
      } else {
        setStatusMsg(res.error || `Gagal mengunggah ${file.name}`);
      }
    }

    setUploading(false);
    await loadMedia();

    if (pickerMode && files.length === 1 && lastUploaded?.url && onSelect) {
      onSelect(lastUploaded.url, lastUploaded);
    }
  };

  const handleCopy = async (item) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id || item.url);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      window.prompt('Copy URL:', item.url);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Hapus file "${item.pathname || 'media'}"?`)) return;
    await mediaStore.deleteMedia(item.id);
    await loadMedia();
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-xl border-2 border-dashed p-5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          dragOver
            ? 'border-cyan-400 bg-cyan-500/10'
            : 'border-white/15 bg-white/[0.03]'
        }`}
      >
        <div className="space-y-1">
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <span>📁 File &amp; Media Manager (Auto WebP + Video)</span>
          </div>
          <p className="text-xs text-white/60">
            Drag &amp; drop atau upload gambar (otomatis dikompres ke <strong>WebP</strong>) &amp; video (MP4/WebM).
          </p>
          {statusMsg && (
            <p className="text-xs font-mono text-emerald-300 pt-1">{statusMsg}</p>
          )}
        </div>

        <label className="cursor-pointer shrink-0 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-semibold text-xs hover:from-violet-500 hover:to-cyan-500 transition-all shadow-lg">
          {uploading ? 'Memproses...' : '+ Upload Gambar / Video'}
          <input
            type="file"
            multiple
            accept={accept === 'image' ? 'image/*' : accept === 'video' ? 'video/*' : 'image/*,video/mp4,video/webm,video/quicktime'}
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
            disabled={uploading}
          />
        </label>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'all', label: 'All Files' },
            { id: 'image', label: 'Images (WebP)' },
            { id: 'video', label: 'Videos' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                filterType === tab.id
                  ? 'bg-[#0E6FE8] text-white border-[#0A4CA6]'
                  : 'bg-white/[0.05] text-white/75 border-white/10 hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama file..."
            className="px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 text-xs text-white placeholder-white/35 focus:outline-none focus:border-cyan-400 w-full sm:w-56"
          />
          <button
            type="button"
            onClick={loadMedia}
            className="px-3 py-1.5 rounded-lg bg-white/[0.06] text-xs text-white/80 hover:bg-white/15"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs font-mono text-white/50">
          Memuat media library...
        </div>
      ) : items.length === 0 ? (
        <div className="py-12 text-center rounded-xl border border-white/10 bg-white/[0.02] text-white/45 text-sm">
          Belum ada media tersimpan. Upload gambar atau video di atas untuk mulai mengisi library.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const isVideo = String(item.mime_type || '').startsWith('video/');
            const extLabel = String(item.mime_type || 'file').split('/')[1]?.toUpperCase() || 'FILE';
            return (
              <div
                key={item.id || item.url}
                className="rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden flex flex-col group hover:border-cyan-400/50 transition-colors"
              >
                <div className="aspect-[16/10] bg-black/50 relative overflow-hidden flex items-center justify-center">
                  {isVideo ? (
                    <video
                      src={item.url}
                      controls
                      preload="metadata"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt={item.pathname || 'Media'}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  )}
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/75 border border-white/15 text-[10px] font-mono text-white">
                    {extLabel} {item.size_bytes ? `• ${formatBytes(item.size_bytes)}` : ''}
                  </span>
                </div>

                <div className="p-3 space-y-2.5 flex-1 flex flex-col justify-between">
                  <div className="text-xs text-white/80 font-mono truncate" title={item.pathname || item.url}>
                    {item.pathname || item.url}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {pickerMode && onSelect && (
                      <button
                        type="button"
                        onClick={() => onSelect(item.url, item)}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#0E6FE8] text-white text-xs font-bold hover:brightness-110"
                      >
                        Pilih / Insert
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="py-1.5 px-2.5 rounded-lg bg-white/[0.08] text-white/85 text-xs hover:bg-white/15"
                    >
                      {copiedId === (item.id || item.url) ? 'Copied!' : 'Copy URL'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="py-1.5 px-2.5 rounded-lg bg-red-500/15 text-red-300 text-xs hover:bg-red-500/30"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const MediaManagerModal = ({ isOpen, onClose, onSelect, accept = 'all' }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[140] bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-4xl max-h-[88vh] xp-window overflow-hidden flex flex-col bg-[#0F1B33] text-white border-2 border-[#0831D9] shadow-2xl">
        <div className="xp-titlebar px-3 py-2 flex items-center justify-between gap-2 select-none">
          <div className="flex items-center gap-2 min-w-0">
            <img src="/icons/xp/My Pictures.png" alt="" className="w-4 h-4 object-contain shrink-0" />
            <span className="font-display font-bold text-xs sm:text-sm text-white truncate">
              Media &amp; File Manager - Choose Asset
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Media Manager"
            className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110 shrink-0"
          >
            <img src="/icons/controls/win-close.png" alt="Close" className="w-full h-full object-contain" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          <MediaManagerPanel
            pickerMode={true}
            accept={accept}
            onSelect={(url, item) => {
              onSelect?.(url, item);
              onClose?.();
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default MediaManagerModal;
