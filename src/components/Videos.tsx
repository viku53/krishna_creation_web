import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Video, Play, CloudOff, Loader2, Film, Sparkles, Clapperboard, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDriveVideos } from './useDriveVideos';
import type { DriveVideoItem } from './useDriveVideos';
import { trackMediaView, trackMediaModalOpen, trackEnquiryCTA } from '../gtm';
import MediaPageHero from './MediaPageHero';

const VIDEOS_FOLDER_ID = import.meta.env.VITE_GOOGLE_DRIVE_VIDEOS_FOLDER_ID as string;

// ── Categories ────────────────────────────────────────────────────────────────
const categories = ['Wedding', 'Pre-Wedding'] as const;
type Category = (typeof categories)[number];

function categorize(name: string): Category {
  const lower = name.toLowerCase();
  if (lower.includes('prewedding') || lower.includes('pre-wedding') || lower.includes('pre wedding')) {
    return 'Pre-Wedding';
  }
  return 'Wedding';
}

// ── Drive Video Modal ─────────────────────────────────────────────────────────
interface VideoModalProps {
  video: DriveVideoItem | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

const VideoModal: React.FC<VideoModalProps> = ({ video, onClose, onPrev, onNext }) => {
  // Keyboard navigation
  React.useEffect(() => {
    if (!video) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev?.();
      if (e.key === 'ArrowRight') onNext?.();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [video, onClose, onPrev, onNext]);

  // Close on backdrop click
  const handleBackdrop = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (!video) return null;

  return (
    <div
      className="media-modal-backdrop"
      onClick={handleBackdrop}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.92)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: 900,
        background: '#000',
        borderRadius: 12,
        overflow: 'hidden',
        boxShadow: '0 25px 80px rgba(0,0,0,0.8)',
        maxHeight: 'calc(100vh - 6rem)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {/* Close */}
        <button
          type="button"
          onClick={e => { e.stopPropagation(); onClose(); }}
          style={{
            position: 'absolute', top: 12, right: 12, zIndex: 10,
            background: 'rgba(15,15,28,0.82)', border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '50%', width: 38, height: 38, cursor: 'pointer', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(8px)',
          }}
          aria-label="Close video"
        >
          <X size={18} />
        </button>

        {/* Prev */}
        {onPrev && (
          <button
            type="button"
            onClick={e => { e.stopPropagation(); onPrev(); }}
            style={{
              position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 10,
              background: 'rgba(15,15,28,0.8)', border: '1px solid rgba(255,255,255,0.18)',
              borderRadius: '50%', width: 42, height: 42, cursor: 'pointer', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(8px)',
            }}
            aria-label="Previous video"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        {/* Next */}
        {onNext && (
          <button
            type="button"
            onClick={e => { e.stopPropagation(); onNext(); }}
            style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 10,
              background: 'rgba(15,15,28,0.8)', border: '1px solid rgba(255,255,255,0.18)',
              borderRadius: '50%', width: 42, height: 42, cursor: 'pointer', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(8px)',
            }}
            aria-label="Next video"
          >
            <ChevronRight size={22} />
          </button>
        )}

        {/*
          Native <video> instead of Google Drive iframe.
          The Drive iframe injects its entire player UI (seek bar, settings,
          Google chrome, black overlay) which can't be styled from outside.
          streamUrl uses the Drive API v3 alt=media endpoint — same as Reels.
        */}
        <video
          key={video.id}
          src={video.streamUrl}
          controls
          autoPlay
          playsInline
          onClick={e => e.stopPropagation()}
          style={{
            width: '100%',
            maxHeight: 'calc(100vh - 6rem)',
            display: 'block',
            objectFit: 'contain',
            background: '#000',
            borderRadius: 12,
          }}
        />
      </div>

      {/* Caption */}
      <div style={{
        marginTop: 12,
        textAlign: 'center',
        color: 'rgba(255,255,255,0.8)',
        fontSize: '0.9rem',
        pointerEvents: 'none',
        maxWidth: 600,
      }}>
        {video.caption}
      </div>
    </div>
  );
};

// ── Video Card ─────────────────────────────────────────────────────────────────
interface VideoCardProps {
  video: DriveVideoItem & { category: Category };
  onClick: () => void;
  index: number;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onClick, index }) => {
  const [thumbError, setThumbError] = useState(false);

  return (
    <div
      className="video-card"
      onClick={onClick}
      tabIndex={0}
      aria-label={`Play ${video.caption}`}
      onKeyDown={e => { if (e.key === 'Enter') onClick(); }}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Thumbnail */}
      <div className="video-thumb">
        {!thumbError ? (
          <img
            src={video.thumbnailUrl}
            alt={video.caption}
            className="video-thumb-img"
            loading="lazy"
            onError={() => setThumbError(true)}
          />
        ) : (
          <div className="video-thumb-placeholder">
            <Video size={40} strokeWidth={1} />
          </div>
        )}
        <div className="video-play-overlay">
          <div className="video-play-btn">
            <Play size={28} fill="white" />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="video-card-info">
        <span className="video-category-tag">{video.category}</span>
        <h3 className="video-card-title">{video.caption}</h3>
      </div>
    </div>
  );
};

// ── Shared SEO metadata for Videos (always emitted, even before Drive loads) ─
const VideosHelmet: React.FC = () => (
  <Helmet>
    <title>Videography Portfolio – Best Cinematic Wedding Films Mumbai | Krishna Creation</title>
    <meta name="description" content="Watch Krishna Creation's cinematic videography portfolio – full-length wedding films, pre-wedding videos & event coverage in Mumbai. 4K cinematic storytelling by Mumbai's best wedding videographer. Book now!" />
    <meta name="keywords" content="best wedding videographer Mumbai, cinematic wedding film Mumbai, wedding video Mumbai, pre-wedding video Mumbai, full wedding film, 4K wedding videography Mumbai, event videography Mumbai, Krishna Creation videos, wedding cinematographer Mumbai, candid wedding film, top videographer Mumbai" />
    <link rel="canonical" href="https://krishnacreationphotography.com/videos" />
    <meta property="og:url" content="https://krishnacreationphotography.com/videos" />
    <meta property="og:type" content="video.other" />
    <meta property="og:title" content="Videography Portfolio | Krishna Creation – Best Wedding Filmmaker Mumbai" />
    <meta property="og:description" content="Cinematic 4K wedding films & event videography by Krishna Creation, Mumbai's best videography studio." />
    <meta property="og:image" content="https://krishnacreationphotography.com/logo.png" />
    <meta property="og:image:alt" content="Cinematic videography portfolio by Krishna Creation Mumbai" />
    <script type="application/ld+json">{JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://krishnacreationphotography.com/" },
        { "@type": "ListItem", "position": 2, "name": "Videography Portfolio", "item": "https://krishnacreationphotography.com/videos" }
      ]
    })}</script>
  </Helmet>
);

// ── Shared Page Hero for Videos (used by Skeleton, Empty, and Main views) ─────
const VideosHero: React.FC<{ subtitle: string; count?: number }> = ({ subtitle, count }) => (
  <MediaPageHero
    icon={<Video size={24} strokeWidth={1.75} />}
    badge="4K Cinematic Wedding Films"
    title="Videography"
    accent="Portfolio"
    subtitle={subtitle}
    backdropImage="/photos/Wedding/12.webp"
    backdropPosition="center 42%"
    stats={[
      { icon: <Clapperboard size={13} />, label: count ? `${count} Films Ready` : 'Full-Length & Teasers' },
      { icon: <Sparkles size={13} />, label: '4K Cinema Grading' },
      { label: 'Weddings & Pre-Wedding' },
    ]}
    actions={[
      {
        label: 'Book Your Film',
        to: '/contact',
        onClick: () => trackEnquiryCTA('Videos Hero Book Film'),
      },
      {
        label: 'Watch Reels',
        to: '/reels',
        icon: <Film size={15} />,
        variant: 'secondary',
      },
    ]}
  />
);

// ── Skeleton loader ────────────────────────────────────────────────────────────
const VideosSkeleton: React.FC = () => (
  <div className="videos-page">
    <VideosHelmet />
    <VideosHero subtitle="Cinematic wedding films that capture every emotion, beautifully." />
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300, color: 'rgba(255,255,255,0.6)', flexDirection: 'column', gap: 12 }}>
      <Loader2 size={40} className="gd-spinner" />
      <p style={{ fontSize: '0.9rem' }}>Loading videos from Google Drive…</p>
    </div>
  </div>
);

// ── Empty / Error state ────────────────────────────────────────────────────────
const VideosEmpty: React.FC<{ error?: string | null }> = ({ error }) => (
  <div className="videos-page">
    <VideosHelmet />
    <VideosHero subtitle="Cinematic wedding films that capture every emotion, beautifully." />
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300, color: 'rgba(255,255,255,0.5)', flexDirection: 'column', gap: 16, padding: '2rem' }}>
      <CloudOff size={48} />
      <p style={{ textAlign: 'center', maxWidth: 320, lineHeight: 1.6, fontSize: '0.9rem' }}>
        {error ?? 'No videos available yet. Check back soon!'}
      </p>
    </div>
  </div>
);

// ── Main component ────────────────────────────────────────────────────────────
const Videos: React.FC = () => {
  const { videos: rawVideos, loading, error } = useDriveVideos(VIDEOS_FOLDER_ID);

  const [selected, setSelected] = useState<'All' | Category>('All');
  const [modalIdx, setModalIdx] = useState<number | null>(null);

  // Attach category to each video
  const videos = useMemo(
    () => rawVideos.map(v => ({ ...v, category: categorize(v.name) as Category })),
    [rawVideos]
  );

  const filtered = useMemo(() => {
    if (selected === 'All') return videos;
    return videos.filter(v => v.category === selected);
  }, [selected, videos]);

  const openModal = (idx: number) => setModalIdx(idx);
  const closeModal = () => setModalIdx(null);
  const prevModal = () => setModalIdx(i => (i !== null && i > 0 ? i - 1 : i));
  const nextModal = () => setModalIdx(i => (i !== null && i < filtered.length - 1 ? i + 1 : i));

  if (!VIDEOS_FOLDER_ID) {
    return <VideosEmpty error="Videos folder not configured yet. Please add VITE_GOOGLE_DRIVE_VIDEOS_FOLDER_ID to your .env file." />;
  }

  if (loading) return <VideosSkeleton />;
  if (error) return <VideosEmpty error={`Could not load videos: ${error}`} />;
  if (videos.length === 0) return <VideosEmpty />;

  return (
    <div className="videos-page">
      <VideosHelmet />

      {/* Page Hero */}
      <VideosHero
        subtitle="Cinematic wedding films that capture every emotion, beautifully — experience moving stories, grand celebrations, and intimate moments in 4K."
        count={videos.length}
      />

      {/* Filter Bar */}
      <div className="filter-bar filter-bar--dark">
        <button
          onClick={() => { setSelected('All'); trackMediaView('video', 'All'); }}
          className={`filter-pill filter-pill--dark ${selected === 'All' ? 'filter-pill--active-dark' : ''}`}
        >
          All ({videos.length})
        </button>
        {categories.map(cat => {
          const count = videos.filter(v => v.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => { setSelected(cat); trackMediaView('video', cat); }}
              className={`filter-pill filter-pill--dark ${selected === cat ? 'filter-pill--active-dark' : ''}`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Video Grid */}
      <div className="videos-grid">
        {filtered.map((video, idx) => (
          <VideoCard
            key={video.id}
            video={video}
            onClick={() => { openModal(idx); trackMediaModalOpen('video'); }}
            index={idx}
          />
        ))}
      </div>

      {/* Empty filter state */}
      {filtered.length === 0 && (
        <div className="photos-all-loaded" style={{ textAlign: 'center', padding: '3rem' }}>
          No videos found in this category
        </div>
      )}

      {/* Modal */}
      <VideoModal
        video={modalIdx !== null ? filtered[modalIdx] : null}
        onClose={closeModal}
        onPrev={modalIdx !== null && modalIdx > 0 ? prevModal : undefined}
        onNext={modalIdx !== null && modalIdx < filtered.length - 1 ? nextModal : undefined}
      />
    </div>
  );
};

export default Videos;
