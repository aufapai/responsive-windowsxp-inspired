import React, { useState, useRef, useEffect } from 'react';
import { mediaStore } from '../../utils/adminStore';
import { formatBytes } from '../../utils/mediaOptimizer';
import { renderRichOrMarkdown, isHtmlContent } from '../../utils/contentRenderer';
import MediaManagerModal from './MediaManagerModal';

function markdownToBasicHtml(text) {
  if (!text) return '<p></p>';
  if (isHtmlContent(text)) return text;
  return text
    .split('\n\n')
    .map((block) => {
      const t = block.trim();
      if (!t) return '';
      if (t.startsWith('## ')) return `<h2>${t.slice(3)}</h2>`;
      if (t.startsWith('### ')) return `<h3>${t.slice(4)}</h3>`;
      if (t.startsWith('- ')) {
        const items = t
          .split('\n')
          .map((l) => `<li>${l.replace(/^[-*]\s+/, '')}</li>`)
          .join('');
        return `<ul>${items}</ul>`;
      }
      return `<p>${t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')}</p>`;
    })
    .join('\n');
}

const RichHtmlEditor = ({ value = '', onChange, placeholder = 'Write your content here...' }) => {
  const [mode, setMode] = useState('compose'); // 'compose' | 'source' | 'preview'
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [fullscreen, setFullscreen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const editorRef = useRef(null);

  useEffect(() => {
    if (mode === 'compose' && editorRef.current) {
      const html = markdownToBasicHtml(value);
      if (editorRef.current.innerHTML !== html) {
        editorRef.current.innerHTML = html;
      }
    }
    // Sync only when switching into compose mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const syncFromEditor = () => {
    if (editorRef.current && onChange) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const exec = (cmd, arg = null) => {
    if (mode !== 'compose' || !editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false, arg);
    syncFromEditor();
  };

  const handleInsertLink = () => {
    const url = window.prompt('Enter link URL (https://...):', 'https://');
    if (!url) return;
    exec('createLink', url);
  };

  const handleInsertImageUrl = () => {
    const url = window.prompt('Enter image URL (https://... or /images/...):', 'https://');
    if (!url) return;
    exec('insertImage', url);
  };

  const insertMediaHtml = (url, mimeType = '', altName = 'Media') => {
    const isVid = String(mimeType).startsWith('video/') || /\.(mp4|webm|mov)(\?|$)/i.test(url);
    const html = isVid
      ? `<figure><video controls playsinline preload="metadata" src="${url}"></video><figcaption>${altName}</figcaption></figure><p></p>`
      : `<figure><img src="${url}" alt="${altName}" loading="lazy" /></figure><p></p>`;
    if (mode === 'compose') {
      exec('insertHTML', html);
    } else {
      onChange(`${value}\n${html}`);
    }
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadStatus('Compressing to WebP...');
    const res = await mediaStore.uploadMedia(file, (msg) => setUploadStatus(msg));
    setUploading(false);
    e.target.value = '';
    if (res.ok && res.url) {
      const savedTxt = res.savedPercent ? ` (saved ${res.savedPercent}%)` : '';
      setUploadStatus(`WebP ${formatBytes(res.sizeBytes)}${savedTxt}`);
      insertMediaHtml(res.url, res.mimeType || 'image/webp', res.filename || file.name);
      setTimeout(() => setUploadStatus(''), 4000);
    } else {
      setUploadStatus('');
      window.alert(res.error || 'Image upload failed');
    }
  };

  const handleUploadVideoFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadStatus('Optimizing video...');
    const res = await mediaStore.uploadMedia(file, (msg) => setUploadStatus(msg));
    setUploading(false);
    e.target.value = '';
    if (res.ok && res.url) {
      const savedTxt = res.savedPercent ? ` (saved ${res.savedPercent}%)` : '';
      setUploadStatus(`Video ${formatBytes(res.sizeBytes)}${savedTxt}`);
      insertMediaHtml(res.url, res.mimeType || 'video/mp4', res.filename || file.name);
      setTimeout(() => setUploadStatus(''), 4000);
    } else {
      setUploadStatus('');
      window.alert(res.error || 'Video upload failed');
    }
  };

  const handleInsertVideo = () => {
    const rawUrl = window.prompt('Paste YouTube video URL:', 'https://www.youtube.com/watch?v=');
    if (!rawUrl) return;
    const match = rawUrl.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    const embedUrl = match ? `https://www.youtube.com/embed/${match[1]}` : rawUrl;
    const html = `<p><iframe src="${embedUrl}" frameborder="0" allowfullscreen="true"></iframe></p>`;
    if (mode === 'compose') exec('insertHTML', html);
    else onChange(`${value}\n${html}`);
  };

  const handleInsertTable = () => {
    const rows = Math.max(1, Math.min(10, parseInt(window.prompt('Rows:', '3') || '3', 10)));
    const cols = Math.max(1, Math.min(8, parseInt(window.prompt('Columns:', '3') || '3', 10)));
    let html = '<table><thead><tr>';
    for (let c = 0; c < cols; c++) html += `<th>Header ${c + 1}</th>`;
    html += '</tr></thead><tbody>';
    for (let r = 0; r < rows - 1; r++) {
      html += '<tr>';
      for (let c = 0; c < cols; c++) html += '<td>Cell</td>';
      html += '</tr>';
    }
    html += '</tbody></table><p></p>';
    if (mode === 'compose') exec('insertHTML', html);
    else onChange(`${value}\n${html}`);
  };

  const handleReplaceAll = () => {
    if (!findText) return;
    const updated = String(value || '').split(findText).join(replaceText);
    onChange(updated);
    if (mode === 'compose' && editorRef.current) {
      editorRef.current.innerHTML = markdownToBasicHtml(updated);
    }
  };

  return (
    <div
      className={`border border-[#808080] rounded bg-[#ECE9D8] text-[#102038] flex flex-col overflow-hidden ${
        fullscreen ? 'fixed inset-3 z-[115] shadow-2xl' : ''
      }`}
    >
      {/* Top Blogger-Style View Switcher + Toolbar (Ref 6) */}
      <div className="px-2.5 py-2 bg-[#E3E0D4] border-b border-[#ACA899] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* View Mode Tabs */}
          <div className="flex items-center gap-1">
            {[
              { id: 'compose', label: 'Compose' },
              { id: 'source', label: '<> Source (HTML)' },
              { id: 'preview', label: 'Live Preview' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setMode(t.id)}
                className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${
                  mode === t.id
                    ? 'bg-[#0E6FE8] text-white border-[#0A4CA6]'
                    : 'bg-white text-[#102038] border-[#ACA899] hover:bg-[#F5F7FA]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowFindReplace((s) => !s)}
              className="px-2.5 py-1 rounded bg-white border border-[#ACA899] text-xs font-semibold hover:bg-[#F5F7FA]"
              title="Find and replace"
            >
              Find &amp; Replace
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((f) => !f)}
              className="px-2.5 py-1 rounded bg-white border border-[#ACA899] text-xs font-semibold hover:bg-[#F5F7FA]"
            >
              {fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </button>
          </div>
        </div>

        {/* Classic Ref 6 Formatting Toolbar */}
        {mode === 'compose' && (
          <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-[#CFCBBF] text-xs">
            {/* Text Decoration */}
            <select
              defaultValue="P"
              onChange={(e) => exec('formatBlock', e.target.value)}
              className="px-2 py-1 rounded bg-white border border-[#ACA899] text-xs font-semibold"
              aria-label="Heading size"
            >
              <option value="P">Normal</option>
              <option value="H2">Heading 2</option>
              <option value="H3">Heading 3</option>
              <option value="BLOCKQUOTE">Quote</option>
            </select>

            <input
              type="color"
              defaultValue="#102038"
              onChange={(e) => exec('foreColor', e.target.value)}
              title="Text Color"
              className="w-7 h-7 p-0.5 bg-white border border-[#ACA899] rounded cursor-pointer"
            />
            <input
              type="color"
              defaultValue="#FFF59D"
              onChange={(e) => exec('hiliteColor', e.target.value)}
              title="Highlight Color"
              className="w-7 h-7 p-0.5 bg-white border border-[#ACA899] rounded cursor-pointer"
            />

            <button type="button" onClick={() => exec('bold')} className="w-7 h-7 rounded bg-white border border-[#ACA899] font-bold hover:bg-[#EEF4FF]" title="Bold">B</button>
            <button type="button" onClick={() => exec('italic')} className="w-7 h-7 rounded bg-white border border-[#ACA899] italic hover:bg-[#EEF4FF]" title="Italic">I</button>
            <button type="button" onClick={() => exec('underline')} className="w-7 h-7 rounded bg-white border border-[#ACA899] underline hover:bg-[#EEF4FF]" title="Underline">U</button>
            <button type="button" onClick={() => exec('strikeThrough')} className="w-7 h-7 rounded bg-white border border-[#ACA899] line-through hover:bg-[#EEF4FF]" title="Strikethrough">S</button>

            <span className="h-5 w-px bg-[#ACA899] mx-0.5" />

            {/* Layout */}
            <button type="button" onClick={() => exec('justifyLeft')} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Align Left">Left</button>
            <button type="button" onClick={() => exec('justifyCenter')} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Align Center">Center</button>
            <button type="button" onClick={() => exec('justifyRight')} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Align Right">Right</button>
            <button type="button" onClick={() => exec('insertOrderedList')} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Numbered List">1.</button>
            <button type="button" onClick={() => exec('insertUnorderedList')} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Bulleted List">List</button>

            <span className="h-5 w-px bg-[#ACA899] mx-0.5" />

            {/* Links */}
            <button type="button" onClick={handleInsertLink} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Insert Link">Link</button>
            <button type="button" onClick={() => exec('unlink')} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Remove Link">Unlink</button>

            <span className="h-5 w-px bg-[#ACA899] mx-0.5" />

            {/* Video, Image & Table */}
            <label className="cursor-pointer px-2 h-7 inline-flex items-center rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Upload Image (Auto-Compress to WebP)">
              {uploading ? 'Processing...' : 'Upload Img (WebP)'}
              <input type="file" accept="image/*" onChange={handleUploadImage} className="hidden" disabled={uploading} />
            </label>
            <label className="cursor-pointer px-2 h-7 inline-flex items-center rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Upload Video (MP4/WebM)">
              Upload Video
              <input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={handleUploadVideoFile} className="hidden" disabled={uploading} />
            </label>
            <button type="button" onClick={() => setMediaModalOpen(true)} className="px-2 h-7 rounded bg-[#EEF4FF] border border-[#0E6FE8] text-[#0A4CA6] font-semibold hover:bg-[#DCEBFF]">
              Media Library
            </button>
            <button type="button" onClick={handleInsertImageUrl} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]">Img URL</button>
            <button type="button" onClick={handleInsertVideo} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]">YouTube</button>
            <button type="button" onClick={handleInsertTable} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]">Table</button>
            {uploadStatus && (
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-mono text-[11px]">
                {uploadStatus}
              </span>
            )}

            <span className="h-5 w-px bg-[#ACA899] mx-0.5" />

            {/* Operations */}
            <button type="button" onClick={() => exec('undo')} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Undo">Undo</button>
            <button type="button" onClick={() => exec('redo')} className="px-2 h-7 rounded bg-white border border-[#ACA899] hover:bg-[#EEF4FF]" title="Redo">Redo</button>
          </div>
        )}

        {/* Find & Replace Bar */}
        {showFindReplace && (
          <div className="pt-2 border-t border-[#CFCBBF] flex flex-wrap items-center gap-2 text-xs">
            <input
              type="text"
              value={findText}
              onChange={(e) => setFindText(e.target.value)}
              placeholder="Find text..."
              className="px-2.5 py-1 bg-white border border-[#ACA899] rounded"
            />
            <input
              type="text"
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              placeholder="Replace with..."
              className="px-2.5 py-1 bg-white border border-[#ACA899] rounded"
            />
            <button
              type="button"
              onClick={handleReplaceAll}
              className="px-3 py-1 rounded bg-[#0E6FE8] text-white font-semibold"
            >
              Replace All
            </button>
          </div>
        )}
      </div>

      {/* Editor Body */}
      <div className={`${fullscreen ? 'flex-1 overflow-y-auto' : 'min-h-[340px] max-h-[540px] overflow-y-auto'} bg-white`}>
        {mode === 'compose' && (
          <div
            ref={editorRef}
            contentEditable
            onInput={syncFromEditor}
            data-placeholder={placeholder}
            className="min-h-[340px] p-5 text-sm sm:text-base text-[#102038] leading-relaxed focus:outline-none [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:my-3 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-[#0E6FE8] [&_a]:underline [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-[#B0C2EB] [&_th]:bg-[#EEF4FF] [&_th]:p-2 [&_td]:border [&_td]:border-[#B0C2EB] [&_td]:p-2 [&_img]:max-w-full [&_img]:my-2 [&_video]:max-w-full [&_video]:my-2"
          />
        )}

        {mode === 'source' && (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={16}
            placeholder="<p>Write HTML or Markdown source here...</p>"
            className="w-full min-h-[340px] p-4 bg-[#0D1829] text-[#E2E8FF] font-mono text-xs sm:text-sm leading-relaxed focus:outline-none resize-y"
          />
        )}

        {mode === 'preview' && (
          <div className="p-6 sm:p-8 bg-white text-[#102038] min-h-[340px]">
            <div className="mb-3 pb-2 border-b border-[#D1D1C7] font-mono text-[11px] text-[#52524C]">
              LIVE PREVIEW (MS WORD / CASE STUDY RENDERER)
            </div>
            {renderRichOrMarkdown(value) || (
              <p className="text-sm text-[#52524C] italic">Nothing to preview yet.</p>
            )}
          </div>
        )}
      </div>

      <MediaManagerModal
        isOpen={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        onSelect={(url, item) => insertMediaHtml(url, item?.mime_type || '', item?.pathname || 'Media')}
      />
    </div>
  );
};

export default RichHtmlEditor;
