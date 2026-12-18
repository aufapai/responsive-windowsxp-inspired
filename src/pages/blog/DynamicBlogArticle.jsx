import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { blogStore } from '../../utils/adminStore';
import { usePageMeta } from '../../hooks/usePageMeta';
import { renderRichOrMarkdown } from '../../utils/contentRenderer';
import WordDocumentShell from '../../components/xp/WordDocumentShell';
import XpWindow from '../../components/xp/XpWindow';
import BsodErrorScreen from '../../components/xp/BsodErrorScreen';

const DynamicBlogArticle = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    blogStore
      .getBySlug(slug)
      .then((post) => {
        if (active) setBlog(post);
      })
      .catch(() => {
        if (active) setBlog(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  usePageMeta({
    title: blog?.title || 'Blog Article',
    description:
      blog?.excerpt ||
      'Field notes on B2B business development, CRM, SQL, ERP workflows, digital marketing, and brand design by Your Name.',
    path: `/blog/${blog?.slug || slug}`,
    image: blog?.coverImage || blog?.cover_image || '/icons/xp/User Accounts.png',
    type: 'article',
    jsonLd: blog
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: blog.title,
          description: blog.excerpt,
          articleSection: blog.category || 'Business & Systems',
          author: { '@id': 'https://your-domain.com/#person' },
          publisher: { '@id': 'https://your-domain.com/#person' },
          image: blog.coverImage || blog.cover_image || 'https://your-domain.com/icons/xp/User Accounts.png',
          url: `https://your-domain.com/blog/${blog.slug || slug}`,
        }
      : null,
  });

  if (loading) {
    return (
      <div className="pt-28 pb-20 min-h-screen px-4">
        <div className="max-w-xl mx-auto">
          <XpWindow title="Microsoft Word - Opening document..." collapsible={false} bodyClassName="p-8">
            <p className="font-mono text-sm text-muted">Opening article document from Neon Postgres...</p>
          </XpWindow>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <BsodErrorScreen
        code="404 : 016F : DOC_NOT_FOUND"
        message={`The document "${slug}.doc" could not be located in C:\\Portfolio\\Blog.`}
      />
    );
  }

  const coverImg = blog.coverImage || blog.cover_image || '';
  const readTime = blog.readTime || blog.read_time || '5 min read';
  const rawDate = blog.date || blog.created_at?.split(' ')[0] || blog.created_at?.split('T')[0] || '';
  let formattedDate = rawDate;
  try {
    if (rawDate) {
      formattedDate = new Date(rawDate).toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
  } catch {
    formattedDate = rawDate;
  }

  return (
    <WordDocumentShell
      filename={`${blog.slug || slug}.doc`}
      category={blog.category || 'Article'}
      title={blog.title}
      date={formattedDate}
      readTime={readTime}
      author={blog.author || 'Your Name'}
      coverImage={coverImg}
      excerpt={blog.excerpt}
    >
      {renderRichOrMarkdown(blog.content || blog.content_md)}
    </WordDocumentShell>
  );
};

export default DynamicBlogArticle;
