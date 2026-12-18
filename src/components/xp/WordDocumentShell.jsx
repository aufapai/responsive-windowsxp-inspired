import React from 'react';
import { Link } from 'react-router-dom';
import XpWindow from './XpWindow';

const WordDocumentShell = ({
  filename = 'Document1.doc',
  category = 'Article',
  title = '',
  date = '',
  readTime = '5 min read',
  author = 'Your Name',
  coverImage = '',
  excerpt = '',
  children,
}) => {
  return (
    <article className="pt-20 pb-20 min-h-screen px-2 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <XpWindow
          title={`${filename} - Microsoft Word`}
          windowKey="wordDoc"
          menuItems={['File', 'Edit', 'View', 'Insert', 'Format', 'Tools', 'Table', 'Window', 'Help']}
          statusLeft={`Page 1   Sec 1   1/1   |   ${readTime}`}
          statusRight={`Author: ${author}`}
          collapsible={false}
        >
          {/* Classic Microsoft Word Formatting Toolbar */}
          <div className="px-3 py-2 bg-elevated border-b border-line flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2.5 py-1 rounded bg-surface border border-line text-ink font-medium">
                Normal
              </span>
              <span className="px-2.5 py-1 rounded bg-surface border border-line text-ink font-medium">
                Plus Jakarta Sans
              </span>
              <span className="px-2 py-1 rounded bg-surface border border-line text-ink font-mono">
                12
              </span>
              <span className="hidden sm:inline-flex items-center gap-0.5 pl-1 border-l border-line">
                <span className="w-6 h-6 inline-flex items-center justify-center rounded bg-surface border border-line font-bold text-ink">
                  B
                </span>
                <span className="w-6 h-6 inline-flex items-center justify-center rounded bg-surface border border-line italic text-ink">
                  I
                </span>
                <span className="w-6 h-6 inline-flex items-center justify-center rounded bg-surface border border-line underline text-ink">
                  U
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="aero-btn-secondary min-h-[32px] px-3 py-1 text-xs font-semibold"
              >
                Print Doc
              </button>
              <Link
                to="/blog"
                className="aero-btn min-h-[32px] inline-flex items-center px-3 py-1 text-xs font-bold"
              >
                Back to Blog
              </Link>
            </div>
          </div>

          {/* Classic Word Horizontal Ruler */}
          <div
            className="hidden sm:flex items-center justify-between px-12 py-1 bg-surface border-b border-line font-mono text-[10px] text-muted select-none"
            aria-hidden="true"
          >
            <span>|</span>
            <span>1</span>
            <span>·</span>
            <span>2</span>
            <span>·</span>
            <span>3</span>
            <span>·</span>
            <span>4</span>
            <span>·</span>
            <span>5</span>
            <span>·</span>
            <span>6</span>
            <span>|</span>
          </div>

          {/* Word Workspace Desk + Crisp A4 Document Paper */}
          <div className="bg-[#93A9C6] dark:bg-[#101C2F] p-3 sm:p-8 md:p-10">
            <div className="max-w-3xl mx-auto bg-surface text-ink border border-line shadow-xl px-6 py-8 sm:px-12 sm:py-12 space-y-6">
              {/* Document Header */}
              <header className="pb-6 border-b border-line space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="px-2.5 py-0.5 rounded bg-elevated border border-line text-accent font-bold uppercase">
                    {category}
                  </span>
                  <span className="text-muted">
                    {date ? `${date} | ` : ''}{readTime} | {author}
                  </span>
                </div>

                <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-ink leading-tight">
                  {title}
                </h1>

                {excerpt && (
                  <p className="text-sm sm:text-base text-muted italic border-l-4 border-accent pl-4 py-1 bg-elevated/60 leading-relaxed">
                    {excerpt}
                  </p>
                )}
              </header>

              {coverImage && (
                <figure className="rounded overflow-hidden border border-line bg-elevated">
                  <img
                    src={coverImage}
                    alt={title}
                    className="w-full max-h-[440px] object-contain bg-elevated"
                  />
                </figure>
              )}

              {/* Readable Document Body */}
              <div className="space-y-4 text-sm sm:text-base text-ink leading-relaxed">
                {children}
              </div>

              {/* Document Footer */}
              <footer className="pt-8 mt-8 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-muted">
                <span>Saved at C:\Portfolio\Blog\{filename}</span>
                <Link
                  to="/blog"
                  className="aero-btn-secondary min-h-[38px] inline-flex items-center justify-center px-4 py-1.5 text-xs font-bold"
                >
                  Back to All Articles
                </Link>
              </footer>
            </div>
          </div>
        </XpWindow>
      </div>
    </article>
  );
};

export default WordDocumentShell;
