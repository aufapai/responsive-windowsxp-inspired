import React, { useState, useEffect } from 'react';
import { mediaStore } from '../../utils/adminStore';

const IconPickerModal = ({ isOpen, currentIcon, onSelect, onClose }) => {
  const [icons, setIcons] = useState([]);
  const [query, setQuery] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    fetch('/icons/xp/manifest.json')
      .then((r) => r.json())
      .then((data) => setIcons(Array.isArray(data) ? data : []))
      .catch(() => setIcons([]));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = icons.filter(
    (ic) =>
      ic.label.toLowerCase().includes(query.toLowerCase()) ||
      ic.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    const res = await mediaStore.uploadImage(file);
    setUploading(false);
    if (res.ok) {
      onSelect(res.url);
      onClose();
    } else {
      setUploadError(res.error);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="xp-window w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="xp-titlebar px-3 py-2 flex items-center justify-between gap-2 select-none">
          <div className="flex items-center gap-2">
            <img src="/icons/xp/Folder Options.png" alt="" className="w-4 h-4 object-contain" />
            <span className="font-display font-bold text-xs sm:text-sm text-white">
              Change Icon - Windows XP Icon Pack
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Icon Picker"
            className="w-[22px] h-[22px] rounded-[4px] overflow-hidden hover:brightness-110"
          >
            <img src="/icons/controls/win-close.png" alt="Close" className="w-full h-full object-contain" />
          </button>
        </div>

        <div className="p-4 bg-surface text-ink space-y-4 overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-line">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari ikon (misal: Computer, Folder, Mail, User)..."
              className="flex-1 min-h-[38px] px-3 py-1.5 rounded bg-elevated border border-line text-xs text-ink"
            />
            <label className="aero-btn cursor-pointer min-h-[38px] inline-flex items-center justify-center px-3.5 py-1.5 text-xs font-bold shrink-0">
              {uploading ? 'Uploading...' : 'Upload Custom PNG'}
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" disabled={uploading} />
            </label>
          </div>

          {uploadError && (
            <p className="text-xs text-red-600 dark:text-red-400 font-medium">{uploadError}</p>
          )}

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
            {filtered.map((ic) => {
              const active = currentIcon === ic.url;
              return (
                <button
                  key={ic.id}
                  type="button"
                  onClick={() => {
                    onSelect(ic.url);
                    onClose();
                  }}
                  className={`p-2.5 rounded border text-center flex flex-col items-center gap-1.5 transition-colors ${
                    active
                      ? 'border-accent bg-accent/15 font-bold'
                      : 'border-line bg-elevated hover:border-accent'
                  }`}
                >
                  <img src={ic.url} alt={ic.label} className="w-9 h-9 object-contain" />
                  <span className="text-[11px] text-ink leading-tight line-clamp-2">{ic.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IconPickerModal;
