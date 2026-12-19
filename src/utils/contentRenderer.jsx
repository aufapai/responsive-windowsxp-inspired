import React from 'react';

const ALLOWED_TAGS = new Set([
  'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'STRIKE',
  'H1', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'BLOCKQUOTE',
  'A', 'IMG', 'VIDEO', 'SOURCE', 'FIGURE', 'FIGCAPTION',
  'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD',
  'HR', 'SPAN', 'DIV', 'PRE', 'CODE', 'IFRAME',
]);

export function isHtmlContent(text) {
  if (!text) return false;
  return /<\s*(p|h[1-6]|div|ul|ol|table|blockquote|img|video|figure|iframe|strong|em|br)\b/i.test(text);
}

export function sanitizeHtml(rawHtml) {
  if (!rawHtml || typeof window === 'undefined') return rawHtml || '';
  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');

  const walk = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === 1) {
        const tag = child.tagName.toUpperCase();
        if (!ALLOWED_TAGS.has(tag)) {
          child.remove();
          continue;
        }
        // Strip dangerous attributes (on*, javascript: href/src)
        for (const attr of Array.from(child.attributes)) {
          const name = attr.name.toLowerCase();
          const val = attr.value || '';
          if (name.startsWith('on')) {
            child.removeAttribute(attr.name);
          } else if ((name === 'href' || name === 'src') && /^\s*javascript:/i.test(val)) {
            child.removeAttribute(attr.name);
          }
        }
        if (tag === 'IFRAME') {
          const src = child.getAttribute('src') || '';
          if (!/^https:\/\/(www\.youtube\.com|player\.vimeo\.com)\//i.test(src)) {
            child.remove();
            continue;
          }
        }
        if (tag === 'A') {
          child.setAttribute('rel', 'noopener noreferrer');
        }
        walk(child);
      }
    }
  };

  walk(doc.body);
  return doc.body.innerHTML;
}

export function renderRichOrMarkdown(text) {
  if (!text) return null;

  if (isHtmlContent(text)) {
    const clean = sanitizeHtml(text);
    return (
      <div
        className="rich-content space-y-4 text-sm sm:text-base text-ink leading-relaxed [&_h2]:font-display [&_h2]:font-bold [&_h2]:text-2xl [&_h2]:pt-4 [&_h2]:pb-1 [&_h2]:border-b [&_h2]:border-line [&_h3]:font-display [&_h3]:font-bold [&_h3]:text-lg [&_h3]:text-accent [&_h3]:pt-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-accent [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-accent [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-line [&_th]:bg-elevated [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_td]:border [&_td]:border-line [&_td]:px-3 [&_td]:py-2 [&_img]:max-w-full [&_img]:rounded [&_img]:border [&_img]:border-line [&_video]:w-full [&_video]:max-h-[520px] [&_video]:rounded [&_video]:border [&_video]:border-line [&_video]:bg-black [&_figure]:my-4 [&_figcaption]:text-xs [&_figcaption]:text-muted [&_figcaption]:mt-1.5 [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:rounded"
        dangerouslySetInnerHTML={{ __html: clean }}
      />
    );
  }

  // Legacy Markdown fallback
  const lines = text.split('\n');
  const elements = [];
  let listBuffer = [];
  let key = 0;

  const flushList = () => {
    if (listBuffer.length > 0) {
      elements.push(
        <ul key={key++} className="list-disc pl-6 space-y-1.5 my-3 text-ink">
          {listBuffer.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      );
      listBuffer = [];
    }
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      return;
    }
    if (trimmed === '---') {
      flushList();
      elements.push(<hr key={key++} className="my-6 border-line" />);
      return;
    }
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      flushList();
      elements.push(
        <figure key={key++} className="my-5 rounded overflow-hidden border border-line bg-elevated">
          <img
            src={imgMatch[2]}
            alt={imgMatch[1] || 'Article illustration'}
            className="w-full max-h-[420px] object-contain bg-elevated"
          />
          {imgMatch[1] && (
            <figcaption className="px-3 py-1.5 text-xs font-mono text-muted border-t border-line">
              {imgMatch[1]}
            </figcaption>
          )}
        </figure>
      );
      return;
    }
    if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(
        <h2 key={key++} className="font-display font-bold text-xl sm:text-2xl text-ink pt-4 pb-1 border-b border-line">
          {trimmed.slice(3)}
        </h2>
      );
      return;
    }
    if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(
        <h3 key={key++} className="font-display font-bold text-lg text-accent pt-3">
          {trimmed.slice(4)}
        </h3>
      );
      return;
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      listBuffer.push(trimmed.slice(2));
      return;
    }

    flushList();
    const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
    elements.push(
      <p key={key++} className="text-ink leading-relaxed">
        {parts.map((part, i) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={i} className="font-bold text-ink">
              {part.slice(2, -2)}
            </strong>
          ) : (
            part
          )
        )}
      </p>
    );
  });

  flushList();
  return <div className="space-y-4 text-sm sm:text-base text-ink leading-relaxed">{elements}</div>;
}
