'use client';
import { useState } from 'react';
import { ArrowUpRight, TrendingUp, Globe, Landmark, BarChart3, PieChart } from 'lucide-react';
import type { NewsItem, NewsCategory } from '@/lib/types';
import { formatDateTime, timeAgo } from '@/lib/format';

type IconComponent = React.ComponentType<{ size?: number; className?: string }>;

const impactConfig = {
  high: { label: 'Impatto alto', bar: 'bg-negative', badge: 'border-negative/40 text-negative' },
  medium: { label: 'Impatto medio', bar: 'bg-accent', badge: 'border-accent/40 text-accent' },
  low: { label: 'Impatto basso', bar: 'bg-positive', badge: 'border-positive/40 text-positive' },
};

const categoryConfig: Record<NewsCategory, { text: string; gradient: string; Icon: IconComponent }> = {
  'Mercati':         { text: 'text-blue-400',    gradient: 'from-blue-950 to-blue-700',       Icon: TrendingUp },
  'Geopolitica':     { text: 'text-orange-400',  gradient: 'from-orange-950 to-orange-700',   Icon: Globe },
  'Banche Centrali': { text: 'text-purple-400',  gradient: 'from-purple-950 to-purple-700',   Icon: Landmark },
  'Earnings':        { text: 'text-emerald-400', gradient: 'from-emerald-950 to-emerald-700', Icon: BarChart3 },
  'Macro':           { text: 'text-cyan-400',    gradient: 'from-cyan-950 to-cyan-700',       Icon: PieChart },
};

interface NewsCardProps {
  news: NewsItem;
  isHero?: boolean;
}

export default function NewsCard({ news, isHero = false }: NewsCardProps) {
  const [imgError, setImgError] = useState(false);
  const impact = impactConfig[news.impact];
  const cat = categoryConfig[news.category] ?? categoryConfig['Mercati'];
  const hasUrl = Boolean(news.url && news.url !== '#');
  const showImage = Boolean(news.imageUrl) && !imgError;
  const linkProps = { href: news.url, target: '_blank', rel: 'noopener noreferrer' } as const;

  // ---------- HERO ----------
  if (isHero) {
    const media = showImage ? (
      <div className="relative aspect-video w-full rounded-md overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={news.imageUrl}
          alt=""
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          onError={() => setImgError(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/20 to-transparent" />
        <div className="absolute bottom-3 left-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          <span className={`flex items-center gap-1.5 px-2 py-1 rounded-sm bg-bg/70 backdrop-blur-sm ${cat.text}`}>
            <cat.Icon size={12} /> {news.category}
          </span>
          <span className={`px-2 py-1 rounded-sm border bg-bg/70 backdrop-blur-sm ${impact.badge}`}>
            {impact.label}
          </span>
        </div>
      </div>
    ) : (
      <div className={`relative h-40 w-full rounded-md overflow-hidden bg-gradient-to-br ${cat.gradient} flex items-center justify-center`}>
        <cat.Icon size={40} className="text-white/50" />
        <div className="absolute bottom-3 left-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          <span className="px-2 py-1 rounded-sm bg-bg/70 text-fg">{news.category}</span>
          <span className={`px-2 py-1 rounded-sm border bg-bg/70 ${impact.badge}`}>{impact.label}</span>
        </div>
      </div>
    );

    return (
      <article className="group">
        {hasUrl ? <a {...linkProps} aria-hidden="true" tabIndex={-1} className="block">{media}</a> : media}

        <h2 className="text-[28px] sm:text-[32px] font-bold leading-tight mt-4 mb-3">
          {hasUrl ? (
            <a {...linkProps} className="hover:text-accent transition-colors">{news.title}</a>
          ) : (
            news.title
          )}
        </h2>

        <p className="text-[15px] text-fg-muted leading-relaxed line-clamp-3 max-w-3xl">
          {news.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-fg-dim">
          <span className="text-fg-muted font-medium">{news.source}</span>
          <span aria-hidden="true">·</span>
          <span>{formatDateTime(news.publishedAt)}</span>
          <span aria-hidden="true">·</span>
          <span>{timeAgo(news.publishedAt)}</span>
          {hasUrl && (
            <a {...linkProps} className="ml-auto inline-flex items-center gap-1 text-accent hover:underline">
              Leggi <ArrowUpRight size={12} />
            </a>
          )}
        </div>
      </article>
    );
  }

  // ---------- STANDARD ----------
  const content = (
    <>
      <div className={`w-0.5 self-stretch rounded-full ${impact.bar}`} aria-hidden="true" />

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] uppercase tracking-wider mb-2">
          <span className={`flex items-center gap-1 ${cat.text}`}>
            <cat.Icon size={11} /> {news.category}
          </span>
          <span className="text-fg-dim" aria-hidden="true">·</span>
          <span className="text-fg-muted normal-case tracking-normal">{news.source}</span>
          <span className="text-fg-dim" aria-hidden="true">·</span>
          <span className="text-fg-dim normal-case tracking-normal">{timeAgo(news.publishedAt)}</span>
        </div>

        <h3 className="text-base font-semibold leading-snug mb-1.5 group-hover:text-accent transition-colors">
          {news.title}
        </h3>

        <p className="text-[13px] text-fg-muted leading-relaxed line-clamp-2">
          {news.description}
        </p>
      </div>

      <div className="shrink-0 w-24 h-[72px] rounded-md overflow-hidden ring-1 ring-border">
        {showImage ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={news.imageUrl}
            alt=""
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${cat.gradient} flex items-center justify-center`}>
            <cat.Icon size={22} className="text-white/50" />
          </div>
        )}
      </div>
    </>
  );

  return (
    <article className="group">
      {hasUrl ? (
        <a {...linkProps} className="flex gap-4 py-4 -mx-2 px-2 rounded-md hover:bg-surface transition-colors">
          {content}
        </a>
      ) : (
        <div className="flex gap-4 py-4">{content}</div>
      )}
    </article>
  );
}
