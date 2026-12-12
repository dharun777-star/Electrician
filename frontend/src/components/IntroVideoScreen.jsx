import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Zap,
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Wrench,
  ShieldCheck,
  Clock,
  CheckCircle2,
  RotateCcw
} from 'lucide-react';

const INTRO_SLIDES = [
  {
    id: 1,
    image: '/images/natural_tools_1.jpg',
    tag: 'Our Everyday Tools',
    tagIcon: Wrench,
    title: 'The Tools We Use Every Day',
    subtitle: 'Simple, reliable tools for honest electrical work',
    description:
      'Every morning, our electricians pack their bag with multimeters, wire cutters, testers, and screwdrivers. These simple hand tools help us do safe and quality work for every customer.',
    bullet: 'Safe Hand Tools • Wire Cutters • Voltage Testers',
    duration: 5000
  },
  {
    id: 2,
    image: '/images/natural_tools_2.jpg',
    tag: 'Safety First',
    tagIcon: ShieldCheck,
    title: 'Careful Wiring & Strong Safety',
    subtitle: 'Making sure every connection is safe and secure',
    description:
      'Electrical work needs patience and care. We test every wire, check every switch, and fix circuit breakers properly so that homes, offices, and shops stay safe from any danger.',
    bullet: 'Proper Wiring • Circuit Breakers • Home & Shop Safety',
    duration: 5200
  },
  {
    id: 3,
    image: '/images/natural_tools_3.jpg',
    tag: 'Hard Work Every Day',
    tagIcon: Clock,
    title: 'Hard Work from Morning to Night',
    subtitle: 'Dedicated service by our skilled electrician team',
    description:
      'Our electricians work hard every single day. From carrying tools to fixing difficult wiring faults, our team takes pride in doing honest work and bringing light to every room.',
    bullet: 'Honest Service • Problem Solvers • Dedicated Workers',
    duration: 5200
  },
  {
    id: 4,
    image: '/images/intro_panel.jpg',
    tag: 'Welcome to R. Nipeksha',
    tagIcon: CheckCircle2,
    title: 'R. Nipeksha Electricals',
    subtitle: 'Proprietor & Director: J. Rajamanickam',
    description:
      'Welcome to our website. Here we record worker daily attendance, track job sites, and manage daily shift earnings fairly and easily. Click below to open the website.',
    bullet: 'Daily Attendance • Job Sites • Transparent Wages',
    duration: 6500
  }
];

export default function IntroVideoScreen({ onFinish }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [isExiting, setIsExiting] = useState(false);
  const hasExitedRef = useRef(false);

  const currentSlide = INTRO_SLIDES[slideIndex];

  const handleExit = useCallback(() => {
    if (hasExitedRef.current) return;
    hasExitedRef.current = true;
    setIsExiting(true);
    setTimeout(() => {
      if (onFinish) onFinish();
    }, 450);
  }, [onFinish]);

  // Timer loop for natural slide progress
  useEffect(() => {
    if (!isPlaying || isExiting) return;

    const intervalMs = 60;
    const step = (intervalMs / currentSlide.duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => Math.min(100, prev + step));
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, isExiting, currentSlide.duration]);

  // Advance slide or exit once progress reaches 100
  useEffect(() => {
    if (progress < 100 || isExiting) return;
    if (slideIndex < INTRO_SLIDES.length - 1) {
      setSlideIndex((s) => s + 1);
      setProgress(0);
    } else {
      handleExit();
    }
  }, [progress, slideIndex, isExiting, handleExit]);

  const handleNext = () => {
    if (slideIndex < INTRO_SLIDES.length - 1) {
      setSlideIndex(slideIndex + 1);
      setProgress(0);
    } else {
      handleExit();
    }
  };

  const handlePrev = () => {
    if (slideIndex > 0) {
      setSlideIndex(slideIndex - 1);
      setProgress(0);
    }
  };

  const handleSelectSlide = (idx) => {
    setSlideIndex(idx);
    setProgress(0);
  };

  const TagIcon = currentSlide.tagIcon;

  return (
    <div className={`natural-intro-overlay ${isExiting ? 'natural-intro-exiting' : ''}`}>
      {/* Background Natural Image Slides */}
      <div className="natural-intro-bg">
        {INTRO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`natural-intro-slide ${idx === slideIndex ? 'active' : ''}`}
            style={{
              backgroundImage: `linear-gradient(to top, rgba(15, 23, 42, 0.92) 0%, rgba(15, 23, 42, 0.55) 50%, rgba(15, 23, 42, 0.75) 100%), url(${slide.image})`
            }}
          />
        ))}
      </div>

      {/* Top Header Bar */}
      <header className="natural-intro-header">
        <div className="natural-intro-brand">
          <div className="natural-brand-badge">
            <Zap size={20} fill="#F59E0B" color="#F59E0B" />
          </div>
          <div>
            <div className="natural-brand-name">R. NIPEKSHA ELECTRICALS</div>
            <div className="natural-brand-sub">Proprietor: J. Rajamanickam</div>
          </div>
        </div>

        {/* Skip button */}
        <button
          type="button"
          className="natural-skip-btn"
          onClick={handleExit}
          title="Skip intro and go to website"
        >
          <span>Skip to Website</span>
          <ArrowRight size={16} />
        </button>
      </header>

      {/* Center Simple Information Card */}
      <main className="natural-intro-center">
        <div className="natural-intro-card" key={currentSlide.id}>
          {/* Simple Tag */}
          <div className="natural-intro-tag">
            <TagIcon size={15} style={{ color: '#F59E0B' }} />
            <span>{currentSlide.tag}</span>
            <span className="natural-slide-count">
              {slideIndex + 1} / {INTRO_SLIDES.length}
            </span>
          </div>

          {/* Simple English Title */}
          <h1 className="natural-intro-title">{currentSlide.title}</h1>

          {/* Subtitle */}
          <h2 className="natural-intro-subtitle">{currentSlide.subtitle}</h2>

          {/* Simple English Description */}
          <p className="natural-intro-desc">{currentSlide.description}</p>

          {/* Bullet points */}
          <div className="natural-intro-bullet">
            <CheckCircle2 size={16} color="#10B981" />
            <span>{currentSlide.bullet}</span>
          </div>

          {/* Action button on last slide */}
          {slideIndex === INTRO_SLIDES.length - 1 ? (
            <div style={{ marginTop: 24 }}>
              <button
                type="button"
                className="natural-enter-btn"
                onClick={handleExit}
              >
                <span>Enter Website Now</span>
                <ArrowRight size={18} />
              </button>
            </div>
          ) : (
            <div style={{ marginTop: 22, display: 'flex', gap: 12 }}>
              <button
                type="button"
                className="natural-next-btn"
                onClick={handleNext}
              >
                <span>Next</span>
                <ChevronRight size={18} />
              </button>
              <button
                type="button"
                className="natural-skip-link"
                onClick={handleExit}
              >
                Go to Website Directly →
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Simple Controls */}
      <footer className="natural-intro-footer">
        {/* Simple Progress Bars */}
        <div className="natural-progress-bar-row">
          {INTRO_SLIDES.map((slide, i) => (
            <div
              key={slide.id}
              className={`natural-progress-segment ${i === slideIndex ? 'active' : i < slideIndex ? 'done' : ''}`}
              onClick={() => handleSelectSlide(i)}
              title={`Go to part ${i + 1}`}
            >
              <div
                className="natural-progress-fill"
                style={{
                  width: i === slideIndex ? `${progress}%` : i < slideIndex ? '100%' : '0%'
                }}
              />
            </div>
          ))}
        </div>

        {/* Clean Controls Bar */}
        <div className="natural-controls-row">
          <div className="natural-ctrl-buttons">
            <button
              type="button"
              className="natural-ctrl-btn"
              onClick={handlePrev}
              disabled={slideIndex === 0}
              title="Previous"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              className="natural-ctrl-btn natural-play-btn"
              onClick={() => setIsPlaying(!isPlaying)}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} style={{ marginLeft: 2 }} />}
            </button>

            <button
              type="button"
              className="natural-ctrl-btn"
              onClick={handleNext}
              title="Next"
            >
              <ChevronRight size={18} />
            </button>

            <button
              type="button"
              className="natural-ctrl-btn"
              onClick={() => {
                setSlideIndex(0);
                setProgress(0);
                setIsPlaying(true);
              }}
              title="Replay from start"
            >
              <RotateCcw size={16} />
            </button>
          </div>

          <div className="natural-footer-text">
            Honoring honest work & daily dedication • <strong>R. Nipeksha Electricals</strong>
          </div>

          <button
            type="button"
            className="natural-footer-enter"
            onClick={handleExit}
          >
            <span>Open Website</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </footer>
    </div>
  );
}
