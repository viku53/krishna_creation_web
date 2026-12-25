import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  Camera,
  Film,
  Video,
  ShoppingBag,
  Mail,
  Phone,
  Instagram,
  ChevronDown,
  ArrowRight,
  Star,
  Sparkles,
  Printer,
  Heart,
  CheckCircle,
  MessageCircle,
  Truck,
  MapPin,
} from 'lucide-react';
import { products, getWhatsAppNumber } from '../data/products';
import {
  trackHeroCTA,
  trackServiceClick,
  trackPortfolioClick,
  trackEnquiryCTA,
  trackSocialClick,
} from '../gtm';

// ─── Animated counter hook ────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1600, start = false) {
  // Default to target so initial HTML/DOM renders real numbers for crawlers before scroll
  const [count, setCount] = useState(target);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    if (!start || hasCompletedRef.current) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      hasCompletedRef.current = true;
      return;
    }

    let startTime: number | null = null;
    let rafId = 0;

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setCount(target);
        hasCompletedRef.current = true;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, start]);

  return count;
}

// ─── Intersection observer hook ───────────────────────────────────────────────
function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold }
    );
    const el = ref.current;
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

// ─── Responsive hook ──────────────────────────────────────────────────────────
function useIsDesktop(breakpoint = 768) {
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= breakpoint : false
  );
  useEffect(() => {
    const handler = () => setIsDesktop(window.innerWidth >= breakpoint);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, [breakpoint]);
  return isDesktop;
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const heroPhotosMobile = [
  '/photos/Wedding/02.webp',
  '/photos/Haldi/01.webp',
  '/photos/Wedding/05.webp',
  '/photos/Engagment/01.webp',
  '/photos/Wedding/09.webp',
];

const heroPhotosDesktop = [
  '/photos/Wedding/01.webp',
  '/photos/Haldi/05.webp',
  '/photos/Wedding/12.webp',
  '/photos/Sangeet/02.webp',
  '/photos/Wedding/20.webp',
];

const stats = [
  { value: 15, suffix: '+', label: 'Years of Excellence' },
  { value: 500, suffix: '+', label: 'Events Covered' },
  { value: 200, suffix: '+', label: 'Happy Clients' },
  { value: 50, suffix: 'K+', label: 'Photos Delivered' },
];

const services = [
  {
    to: '/photos',
    icon: <Camera size={22} strokeWidth={1.7} />,
    tag: 'Candid & Editorial',
    title: 'Photography',
    desc: 'Timeless wedding, pre-wedding & portrait frames filled with genuine emotion.',
    accent: '#fb7185',
    bg: '/photos/Wedding/09.webp',
  },
  {
    to: '/reels',
    icon: <Film size={22} strokeWidth={1.7} />,
    tag: 'Same-Day Edits',
    title: 'Reels',
    desc: 'Vertical 9:16 highlight reels crafted to relive your celebration instantly.',
    accent: '#c084fc',
    bg: '/photos/Haldi/06.webp',
  },
  {
    to: '/videos',
    icon: <Video size={22} strokeWidth={1.7} />,
    tag: '4K Cinema',
    title: 'Videography',
    desc: 'Full-length cinematic wedding films with story-driven grading & drone shots.',
    accent: '#60a5fa',
    bg: '/photos/Pre-Wedding/024.webp',
  },
  {
    to: '/instant-printing',
    icon: <ShoppingBag size={22} strokeWidth={1.7} />,
    tag: 'Same-Day Mumbai',
    title: 'Instant Printing',
    desc: 'Custom photo mugs, magic mugs, frames, prints & live event printing booths.',
    accent: '#fbbf24',
    bg: '/photos/Wedding/41.webp',
  },
];

const galleryShots = [
  {
    src: '/photos/Wedding/05.webp',
    alt: 'Wedding photography Mumbai – bride and groom captured by Krishna Creation',
    label: 'Wedding',
  },
  {
    src: '/photos/Pre-Wedding/02.webp',
    alt: 'Pre-wedding photography shoot Mumbai by Krishna Creation',
    label: 'Pre-Wedding',
  },
  {
    src: '/photos/Wedding/13.webp',
    alt: 'Candid wedding photography Mumbai – emotional moment by Krishna Creation',
    label: 'Candid',
  },
  {
    src: '/photos/Wedding/40.webp',
    alt: 'Wedding ceremony photography Mumbai by Nikunj Sindhwad & Kunj Sindhwad',
    label: 'Ceremony',
  },
  {
    src: '/photos/Haldi/05.webp',
    alt: 'Haldi ceremony photography Mumbai – vibrant colours by Krishna Creation',
    label: 'Haldi',
  },
];

const eventSolutions = [
  {
    icon: <Camera size={24} />,
    iconBg: 'linear-gradient(135deg, #f43f5e, #ec4899)',
    title: 'End-to-End Event Coverage',
    desc: 'Experienced photographers, cinematographers, and editors covering every ceremony across Mumbai, Navi Mumbai & Thane.',
    tags: ['Weddings', 'Pre-Wedding', 'Ring Ceremony', 'Haldi & Sangeet', 'Corporate', 'Birthdays'],
    features: [
      'Candid & traditional photography',
      '4K cinematic videography & drone shots',
      'Same-day highlight reels for social sharing',
      'Dedicated team led by Nikunj & Kunj Sindhwad',
    ],
    ctaLabel: 'Enquire Now',
    ctaTo: '/contact',
    ctaVariant: 'primary',
    ctaIcon: <Heart size={15} />,
    trackLabel: 'Enquire Now',
  },
  {
    icon: <Printer size={24} />,
    iconBg: 'linear-gradient(135deg, #f59e0b, #f97316)',
    title: 'Live Instant Printing Booth',
    desc: 'Turn every celebration into a keepsake experience. Guests walk out with freshly printed photos, custom mugs, and framed memories in minutes.',
    tags: ['Weddings', 'Receptions', 'Birthdays', 'Corporate Events'],
    features: [
      'On-site photo printing in minutes',
      'Custom mug, frame & keychain keepsakes',
      'Branded borders tailored to your event',
      'Full booth setup & crew included',
    ],
    ctaLabel: 'Explore Live Booth',
    ctaTo: '/instant-printing?booth=1',
    ctaVariant: 'amber',
    ctaIcon: <Sparkles size={15} />,
    trackLabel: 'Book for Your Event',
  },
];

const testimonials = [
  {
    name: 'Kinjal & Ronak',
    event: 'Wedding & Reels · Mumbai',
    text: 'Krishna Creation captured every emotion of our wedding perfectly. The reels were magical!',
    stars: 5,
  },
  {
    name: 'Meera S.',
    event: 'Live Event Printing',
    text: 'The instant prints were so beautiful. Our family was blown away by the quality!',
    stars: 5,
  },
  {
    name: 'Kiran & Paren',
    event: 'Wedding Film · Mumbai',
    text: 'Absolutely cinematic. Every frame felt like a painting. Highly recommended!',
    stars: 5,
  },
];

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard: React.FC<{ value: number; suffix: string; label: string; start: boolean }> = ({
  value,
  suffix,
  label,
  start,
}) => {
  const count = useCountUp(value, 1600, start);
  return (
    <div className="kc-stat-item">
      <span className="kc-stat-value">
        {count}
        {suffix}
      </span>
      <span className="kc-stat-label">{label}</span>
    </div>
  );
};

// ─── Home Component ───────────────────────────────────────────────────────────
const Home: React.FC = () => {
  const isDesktop = useIsDesktop();
  const heroPhotos = isDesktop ? heroPhotosDesktop : heroPhotosMobile;
  const [heroIndex, setHeroIndex] = useState(0);
  const activeHeroIndex = heroPhotos.length > 0 ? heroIndex % heroPhotos.length : 0;
  const [statsSectionRef, statsInView] = useInView(0.25);
  const servicesSectionRef = useRef<HTMLElement>(null);

  const whatsappNumber = getWhatsAppNumber();
  const emailAddress = import.meta.env.VITE_EMAILJS_TO_EMAIL || 'krishnacreation1606@gmail.com';
  const featuredProducts = products.slice(0, 4);

  // Auto-cycle hero slideshow
  useEffect(() => {
    const t = setInterval(() => setHeroIndex(i => (i + 1) % heroPhotos.length), 4500);
    return () => clearInterval(t);
  }, [heroPhotos.length]);

  return (
    <div className="home-page">
      <Helmet>
        <title>Krishna Creation | Wedding &amp; Event Photography in Mumbai</title>
        <meta
          name="description"
          content="15+ years & 500+ events in Mumbai. Book candid wedding photography, 4K cinematic films, same-day reels, and live instant photo & mug printing. Call today!"
        />
        <meta
          name="keywords"
          content="best photography studio Mumbai, best wedding photographer Mumbai, photography near me Mumbai, wedding photography Mumbai, pre-wedding photography Mumbai, candid photography Mumbai, portrait photography, haldi photography Mumbai, sangeet photography, engagement photography Mumbai, event photographer Mumbai, cinematic reels, videography Mumbai, 4K wedding videography, top photographer Mumbai, professional photographer Mumbai, affordable wedding photographer Mumbai, Nikunj Sindhwad photographer, Krishna Creation Mumbai"
        />
        <link rel="canonical" href="https://krishnacreationphotography.com/" />
        <meta property="og:url" content="https://krishnacreationphotography.com/" />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="Krishna Creation | Best Photography Studio Mumbai – Wedding & Pre-Wedding Photography"
        />
        <meta
          property="og:description"
          content="Mumbai's best photography studio – wedding, pre-wedding, portrait & candid photography. 4K cinematic reels & videography by Nikunj Sindhwad & Kunj Sindhwad. 15+ years, 2000+ happy clients. Modern Vision, Timeless Memories."
        />
        <meta property="og:image" content="https://krishnacreationphotography.com/photos/Wedding/01.webp" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="800" />
        <meta property="og:image:alt" content="Krishna Creation – Best Wedding Photography in Mumbai" />
        <meta name="twitter:url" content="https://krishnacreationphotography.com/" />
        <meta name="twitter:title" content="Krishna Creation | Best Photography Studio Mumbai" />
        <meta
          name="twitter:description"
          content="Mumbai's top wedding & event photography studio. 15+ years, 2000+ happy clients. Book now!"
        />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://krishnacreationphotography.com/',
            },
          ],
        })}</script>
      </Helmet>

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="hero-section" aria-label="Hero">
        {/* Background slideshow */}
        {heroPhotos.map((src, i) => (
          <div
            key={src}
            className={`hero-bg ${i === activeHeroIndex ? 'hero-bg--active' : ''}`}
            style={{ backgroundImage: `url(${src})` }}
            aria-hidden="true"
          />
        ))}
        <div className="hero-overlay" aria-hidden="true" />
        <div className="hero-glow hero-glow--rose" aria-hidden="true" />
        <div className="hero-glow hero-glow--amber" aria-hidden="true" />

        {/* Minimal floating brand bar */}
        <header className="hero-topbar">
          <Link to="/" className="hero-brand" aria-label="Krishna Creation Home">
            <img src="/logo.png" alt="Krishna Creation logo" className="hero-brand-logo" />
            <div className="hero-brand-text">
              <span className="hero-brand-name">Krishna Creation</span>
              <span className="hero-brand-loc">Mumbai Studio</span>
            </div>
          </Link>
          <a
            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
              'Hi Krishna Creation, I would like to enquire about photography/videography or instant printing for an upcoming event.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hero-topbar-cta"
            onClick={() => trackSocialClick('WhatsApp', 'home_topbar')}
          >
            <MessageCircle size={14} />
            <span>WhatsApp</span>
          </a>
        </header>

        {/* Main Hero Content */}
        <div className="hero-content">
          <div className="hero-badge">
            <Star size={12} fill="currentColor" />
            <span>Premium Photography Studio · Mumbai</span>
          </div>

          <h1 className="hero-title">
            Wedding, Pre-Wedding &amp; Event Photography Studio in{' '}
            <span className="hero-title-accent">Mumbai</span>
          </h1>

          <p className="hero-subtitle">
            Modern Vision, Timeless Memories — 15+ years of candid photography, 4K cinematic films,
            same-day reels, and live instant printing across Mumbai.
          </p>

          <div className="hero-cta">
            <Link
              to="/photos"
              className="hero-btn-primary"
              aria-label="View Portfolio"
              onClick={() => trackHeroCTA('View Portfolio')}
            >
              <span>View Portfolio</span>
              <ArrowRight size={17} />
            </Link>
            <Link
              to="/contact"
              aria-label="Book a Session"
              onClick={() => {
                trackHeroCTA('Book a Session');
                setTimeout(() => {
                  window.location.hash = 'contact-us';
                }, 100);
              }}
              className="hero-btn-secondary"
            >
              Book a Session
            </Link>
          </div>

          {/* Interactive slide dots */}
          <div className="hero-dots" aria-label="Hero slideshow controls">
            {heroPhotos.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setHeroIndex(i)}
                className={`hero-dot ${i === activeHeroIndex ? 'hero-dot--active' : ''}`}
                aria-label={`Go to slide ${i + 1}`}
                aria-pressed={i === activeHeroIndex}
              />
            ))}
          </div>
        </div>

        {/* Scroll hint */}
        <button
          type="button"
          className="hero-scroll-hint"
          aria-label="Scroll to services"
          onClick={() => servicesSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
        >
          <span>Scroll</span>
          <ChevronDown size={16} />
        </button>
      </section>

      {/* ── FLOATING STATS STRIP ─────────────────────────────────────────── */}
      <section className="kc-stats-wrap" ref={statsSectionRef} aria-label="Studio highlights">
        <div className="kc-stats-card">
          {stats.map(s => (
            <StatCard key={s.label} {...s} start={statsInView} />
          ))}
        </div>
      </section>

      {/* ── SIGNATURE SERVICES ───────────────────────────────────────────── */}
      <section className="services-section" ref={servicesSectionRef} aria-label="Our services">
        <div className="section-header">
          <p className="section-eyebrow">What We Do</p>
          <h2 className="section-title">Crafting Every Moment</h2>
          <p className="section-sub">
            Four distinct disciplines, one unified passion for visual storytelling.
          </p>
        </div>

        <div className="services-grid">
          {services.map(service => (
            <Link
              to={service.to}
              key={service.title}
              className="service-card"
              aria-label={`Explore ${service.title} service`}
              onClick={() => {
                trackServiceClick(service.title);
                setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
              }}
            >
              <div
                className="service-card-bg"
                style={{ backgroundImage: `url(${service.bg})` }}
                aria-hidden="true"
              />
              <div className="service-card-overlay" aria-hidden="true" />

              <div className="service-card-content">
                <span className="service-tag" style={{ color: service.accent }}>
                  {service.tag}
                </span>
                <div className="service-icon" style={{ color: service.accent }}>
                  {service.icon}
                </div>
                <h3 className="service-title">{service.title}</h3>
                <p className="service-desc">{service.desc}</p>
                <div className="service-link" style={{ color: service.accent }}>
                  Explore <ArrowRight size={14} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── GALLERY BENTO MOSAIC ─────────────────────────────────────────── */}
      <section className="portfolio-strip" aria-label="Portfolio preview">
        <div className="section-header">
          <p className="section-eyebrow">The Gallery</p>
          <h2 className="section-title">Moments We&apos;ve Captured</h2>
          <p className="section-sub">
            A glimpse into real weddings, haldi celebrations, and pre-wedding stories across Mumbai.
          </p>
        </div>

        <div className="portfolio-mosaic">
          {galleryShots.map(({ src, alt, label }, i) => (
            <Link
              to="/photos"
              key={src}
              className={`mosaic-item mosaic-item--${i + 1}`}
              onClick={() => trackPortfolioClick()}
            >
              <img src={src} alt={alt} className="mosaic-img" loading="lazy" decoding="async" />
              <div className="mosaic-overlay" aria-hidden="true" />
              <span className="mosaic-label">{label}</span>
            </Link>
          ))}
        </div>

        <div className="kc-center-cta">
          <Link
            to="/photos"
            className="hero-btn-primary"
            aria-label="See Full Gallery"
            onClick={() => {
              trackPortfolioClick();
              setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
            }}
          >
            <span>See Full Gallery</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* ── INSTANT PRINTING SPOTLIGHT ───────────────────────────────────── */}
      <section className="home-print-section" aria-label="Instant printing gifts">
        <div className="section-header">
          <p className="section-eyebrow">Print Store · Same-Day Mumbai</p>
          <h2 className="section-title">Personalized Photo Gifts</h2>
          <p className="section-sub">
            Studio-printed ceramic mugs, magic mugs, frames &amp; keychains delivered across Mumbai.
          </p>
        </div>

        <div className="home-print-grid">
          {featuredProducts.map(product => (
            <Link
              key={product.id}
              to={`/instant-printing/${product.id}`}
              className="home-print-card"
              onClick={() => trackServiceClick(product.title)}
            >
              <div className="home-print-media">
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  loading="lazy"
                  decoding="async"
                  width={400}
                  height={400}
                />
                <span className="home-print-price">{product.price}</span>
              </div>
              <div className="home-print-body">
                <h3 className="home-print-title">{product.title}</h3>
                <span className="home-print-delivery">
                  <Truck size={11} />
                  Same-Day Mumbai
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="kc-center-cta">
          <Link
            to="/instant-printing"
            className="hero-btn-secondary"
            onClick={() => trackServiceClick('Instant Printing Store')}
          >
            <ShoppingBag size={16} />
            <span>Explore Print Store</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── COMPLETE EVENT SOLUTIONS (2-PILLAR SPLIT) ────────────────────── */}
      <section className="kc-solutions-section" aria-label="Complete event solutions">
        <div className="section-header">
          <p className="section-eyebrow">Event Solutions</p>
          <h2 className="section-title">Everything For Your Celebration</h2>
          <p className="section-sub">
            From capturing candid moments to printing keepsakes live at your venue.
          </p>
        </div>

        <div className="kc-solutions-grid">
          {eventSolutions.map(sol => (
            <article key={sol.title} className="kc-solution-card">
              <div className="kc-solution-icon" style={{ background: sol.iconBg }}>
                {sol.icon}
              </div>
              <h3 className="kc-solution-title">{sol.title}</h3>
              <p className="kc-solution-desc">{sol.desc}</p>

              <div className="kc-solution-tags">
                {sol.tags.map(tag => (
                  <span key={tag} className="kc-solution-tag">
                    {tag}
                  </span>
                ))}
              </div>

              <ul className="kc-solution-features">
                {sol.features.map(item => (
                  <li key={item}>
                    <CheckCircle size={14} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <Link
                to={sol.ctaTo}
                className={`kc-solution-btn ${
                  sol.ctaVariant === 'amber' ? 'kc-solution-btn--amber' : ''
                }`}
                onClick={() => trackEnquiryCTA(sol.trackLabel)}
              >
                {sol.ctaIcon}
                <span>{sol.ctaLabel}</span>
                <ArrowRight size={14} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────────────── */}
      <section className="testimonials-section" aria-label="Testimonials">
        <div className="section-header">
          <p className="section-eyebrow">Kind Words</p>
          <h2 className="section-title">Love From Our Clients</h2>
        </div>

        <div className="testimonials-grid">
          {testimonials.map(t => (
            <article key={t.name} className="testimonial-card">
              <div className="testimonial-stars">
                {Array.from({ length: t.stars }).map((_, si) => (
                  <Star key={si} size={14} fill="#f59e0b" color="#f59e0b" />
                ))}
              </div>
              <p className="testimonial-text">&ldquo;{t.text}&rdquo;</p>
              <div className="testimonial-author">
                <span className="testimonial-name">{t.name}</span>
                <span className="testimonial-event">{t.event}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── FINAL CONVERSION CTA BAND ────────────────────────────────────── */}
      <section className="home-cta-band" aria-label="Book your event">
        <div className="home-cta-card">
          <div className="home-cta-glow" aria-hidden="true" />
          <p className="section-eyebrow">Let&apos;s Create Together</p>
          <h2 className="home-cta-title">Planning a Wedding or Celebration in Mumbai?</h2>
          <p className="home-cta-sub">
            Share your event date for a personalized photography, 4K film &amp; live printing quote
            within 24 hours.
          </p>
          <div className="hero-cta">
            <Link
              to="/contact"
              className="hero-btn-primary"
              onClick={() => {
                trackEnquiryCTA('Home Final CTA Book');
                setTimeout(() => {
                  window.location.hash = 'contact-us';
                }, 100);
              }}
            >
              <span>Book a Session</span>
              <ArrowRight size={17} />
            </Link>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                'Hi Krishna Creation, I would like to get a quote for my upcoming event in Mumbai.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="home-cta-wa"
              onClick={() => trackSocialClick('WhatsApp', 'home_final_cta')}
            >
              <MessageCircle size={17} />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────────────── */}
      <footer className="home-footer" aria-label="Footer">
        <div className="footer-brand">
          <div className="footer-logo">
            <img src="/logo.png" alt="Krishna Creation" />
          </div>
          <h2 className="footer-brand-name">Krishna Creation</h2>
          <p className="footer-tagline">Modern Vision, Timeless Memories.</p>
          <div className="footer-socials">
            <a
              href="https://www.instagram.com/krishna_creation10"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="footer-social-btn"
              onClick={() => trackSocialClick('Instagram', 'footer')}
            >
              <Instagram size={18} />
            </a>
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="footer-social-btn"
              onClick={() => trackSocialClick('WhatsApp', 'footer')}
            >
              <MessageCircle size={18} />
            </a>
            <a
              href={`tel:+${whatsappNumber}`}
              aria-label="Call us"
              className="footer-social-btn"
              onClick={() => trackSocialClick('Phone', 'footer')}
            >
              <Phone size={18} />
            </a>
            <a
              href={`mailto:${emailAddress}`}
              aria-label="Email us"
              className="footer-social-btn"
              onClick={() => trackSocialClick('Email', 'footer')}
            >
              <Mail size={18} />
            </a>
          </div>
        </div>

        <div className="footer-nav-grid">
          <div className="footer-nav-col">
            <h3 className="footer-nav-heading">Services</h3>
            <Link to="/photos" className="footer-nav-link">
              Photography
            </Link>
            <Link to="/reels" className="footer-nav-link">
              Reels
            </Link>
            <Link to="/videos" className="footer-nav-link">
              Videography
            </Link>
            <Link to="/instant-printing" className="footer-nav-link">
              Instant Printing
            </Link>
          </div>
          <div className="footer-nav-col">
            <h3 className="footer-nav-heading">Studio</h3>
            <Link to="/" className="footer-nav-link">
              Home
            </Link>
            <Link to="/track-order" className="footer-nav-link">
              Track Order
            </Link>
            <Link to="/contact" className="footer-nav-link">
              Contact Us
            </Link>
          </div>
          <div className="footer-nav-col">
            <h3 className="footer-nav-heading">Get in Touch</h3>
            <a
              href={`tel:+${whatsappNumber}`}
              className="footer-nav-link"
              onClick={() => trackSocialClick('Phone', 'footer_nav')}
            >
              Call Us
            </a>
            <a
              href={`mailto:${emailAddress}`}
              className="footer-nav-link"
              onClick={() => trackSocialClick('Email', 'footer_nav')}
            >
              Mail Us
            </a>
            <a
              href="https://www.instagram.com/krishna_creation10"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-nav-link"
              onClick={() => trackSocialClick('Instagram', 'footer_nav')}
            >
              Instagram
            </a>
            <address className="footer-address">
              <MapPin size={13} />
              <span>Solitaire Edge, Kandivali, Mumbai, Maharashtra – 400101</span>
            </address>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Krishna Creation. All rights reserved.</span>
          <span>Made with care in Mumbai</span>
        </div>
      </footer>
    </div>
  );
};

export default Home;
