import React, { useEffect, useState } from 'react';
import { PROFILE } from '../data/portfolioData';

export default function HudOverlay({
  scrollProgress,
  soundOn,
  onToggleSound,
  onOpenArchive,
  onJumpToHero,
  onJumpToProgress,
  onEmailClick,
}) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-IN', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  // Determine active chapter 1..6
  const chapter =
    scrollProgress < 0.16
      ? '01'
      : scrollProgress < 0.32
      ? '02'
      : scrollProgress < 0.48
      ? '03'
      : scrollProgress < 0.64
      ? '04'
      : scrollProgress < 0.86
      ? '05'
      : '06';

  // Scene 1 scroll prompt fades out as user begins scrolling
  const introPromptOpacity = Math.max(0, 1 - scrollProgress / 0.12);

  // Scene 4 portfolio discipline heading
  const quoteIn = Math.min(1, Math.max(0, (scrollProgress - 0.47) / 0.06));
  const quoteOut = Math.min(1, Math.max(0, (0.65 - scrollProgress) / 0.05));
  const quoteOpacity = quoteIn * quoteOut;

  // Scene 5 Hero reveal (0.64 -> 0.87)
  const heroIn = Math.min(1, Math.max(0, (scrollProgress - 0.64) / 0.07));
  const heroOut = Math.min(1, Math.max(0, (0.89 - scrollProgress) / 0.06));
  const heroOpacity = heroIn * heroOut;

  // Scene 6 REACH OUT finale (0.86 -> 1.00)
  const contactOpacity = Math.min(1, Math.max(0, (scrollProgress - 0.86) / 0.07));

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none overflow-hidden">
      {/* Top Scroll Progress Hairline */}
      <div className="fixed top-0 left-0 right-0 h-[2px] bg-white/[0.06] z-30 pointer-events-none">
        <div
          className="h-full transition-[width] duration-75 ease-out shadow-[0_0_10px_rgba(0,212,255,0.65)]"
          style={{
            width: `${Math.min(100, Math.max(0, scrollProgress * 100))}%`,
            background: 'linear-gradient(90deg, #0066FF, #00D4FF 65%, #FFB36B)',
          }}
        />
      </div>

      {/* =======================================================
          TOP HUD BAR (Logo left + Audio/Available/Menu right)
          ======================================================= */}
      <header className="absolute top-0 left-0 right-0 px-6 sm:px-10 pt-6 flex items-start justify-between pointer-events-auto">
        {/* Top-left geometric interlocking brand mark + tiny HUD frame */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="group flex flex-col items-start gap-2.5 text-left focus:outline-none"
          aria-label="Scroll to top"
        >
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            className="text-white transition-transform duration-300 group-hover:scale-105"
          >
            {/* Interlocking square/C-shaped geometric mark */}
            <path
              d="M4 4H22V12H12V24H22V32H4V4Z"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M16 14H32V32H24V22H16V14Z"
              stroke="#00D4FF"
              strokeWidth="1.6"
            />
          </svg>
          <div className="w-7 h-5 border border-white/30 relative flex items-center justify-center">
            <span className="w-1 h-1 bg-[#00D4FF] rounded-full" />
            <span className="absolute -bottom-3.5 left-0 font-mono-hud text-[8px] tracking-widest text-white/45">
              RG.01
            </span>
          </div>
        </button>

        {/* Top-right: Audio waveform toggle + AVAILABLE + ••• menu */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Audio Waveform Toggle */}
          <button
            onClick={onToggleSound}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/15 hover:border-[#00D4FF]/60 hover:shadow-[0_0_16px_rgba(0,212,255,0.2)] bg-black/45 backdrop-blur-md transition-all duration-300"
            title={soundOn ? 'Mute Ambient Synth' : 'Play Ambient Synth'}
          >
            <div className="flex items-end gap-[2.5px] h-3.5">
              <span
                className={`w-[2px] bg-white origin-bottom ${
                  soundOn ? 'h-3.5 animate-wave-1 bg-[#00D4FF]' : 'h-1.5 opacity-50'
                }`}
              />
              <span
                className={`w-[2px] bg-white origin-bottom ${
                  soundOn ? 'h-3.5 animate-wave-2 bg-[#00D4FF]' : 'h-2.5 opacity-50'
                }`}
              />
              <span
                className={`w-[2px] bg-white origin-bottom ${
                  soundOn ? 'h-3.5 animate-wave-3 bg-[#00D4FF]' : 'h-1 opacity-50'
                }`}
              />
              <span
                className={`w-[2px] bg-white origin-bottom ${
                  soundOn ? 'h-3.5 animate-wave-4 bg-[#00D4FF]' : 'h-2 opacity-50'
                }`}
              />
            </div>
            <span className="font-mono-hud text-[9px] tracking-[0.18em] text-white/70 hidden sm:inline">
              {soundOn ? 'AUDIO' : 'MUTED'}
            </span>
          </button>

          {/* AVAILABLE green indicator */}
          <button
            onClick={() => onOpenArchive('contact')}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 hover:border-[#22C55E]/50 bg-black/45 backdrop-blur-md font-mono-hud text-[10px] tracking-[0.22em] text-white/90 hover:text-white transition-all duration-300"
          >
            <span className="w-2 h-2 rounded-full bg-[#22C55E] shadow-[0_0_8px_#22C55E] animate-pulse" />
            <span>AVAILABLE</span>
          </button>

          {/* ••• Menu Button */}
          <button
            onClick={() => onOpenArchive('projects')}
            className="flex items-center gap-1 px-3 py-2 rounded-full border border-white/20 hover:border-[#00D4FF]/70 hover:shadow-[0_0_16px_rgba(0,212,255,0.22)] bg-black/50 backdrop-blur-md transition-all duration-300 group"
            aria-label="Open Portfolio Archive"
          >
            <span className="w-1 h-1 rounded-full bg-white group-hover:bg-[#00D4FF]" />
            <span className="w-1 h-1 rounded-full bg-white group-hover:bg-[#00D4FF]" />
            <span className="w-1 h-1 rounded-full bg-white group-hover:bg-[#00D4FF]" />
          </button>
        </div>
      </header>

      {/* =======================================================
          SCENE 1 CINEMATIC GATE TITLE & SCROLL PROMPT
          ======================================================= */}
      {introPromptOpacity > 0.02 && (
        <>
          {/* Editorial Title Framed Inside the Stone Archway */}
          <div
            style={{
              opacity: introPromptOpacity,
              transform: `translate(-50%, calc(-50% - ${(1 - introPromptOpacity) * 18}px))`,
            }}
            className="absolute left-1/2 top-[44%] text-center pointer-events-none px-4"
          >
            <div className="font-mono-hud text-[9px] sm:text-[10px] tracking-[0.42em] text-[#00D4FF]/85 uppercase mb-2.5 drop-shadow-[0_0_12px_rgba(0,212,255,0.45)]">
              PORTFOLIO · 2026
            </div>
            <h2 className="text-xl sm:text-3xl md:text-4xl font-bold tracking-[0.28em] text-white/95 uppercase drop-shadow-[0_0_24px_rgba(0,0,0,0.95)]">
              RUTVI GAUTAMI
            </h2>
            <div
              className="mx-auto mt-3 h-[1px] w-28 sm:w-36"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.75), rgba(255,255,255,0.5), transparent)',
              }}
            />
            <div className="mt-2.5 font-mono-hud text-[9px] sm:text-[10px] tracking-[0.32em] text-white/65 uppercase">
              SOFTWARE · ML · DATA
            </div>
          </div>

          <div
            style={{ opacity: introPromptOpacity }}
            className="absolute bottom-14 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 transition-opacity"
          >
            <span className="font-mono-hud text-[10px] tracking-[0.35em] text-white/75 uppercase">
              SCROLL TO ENTER PORTAL
            </span>
            <div className="w-[1px] h-9 bg-gradient-to-b from-[#00D4FF] to-transparent animate-pulse" />
            <button
              onClick={onJumpToHero}
              className="pointer-events-auto font-mono-hud text-[9px] tracking-[0.22em] text-white/45 hover:text-[#00D4FF] transition-colors mt-1 cursor-pointer"
            >
              [ SKIP TO HERO ]
            </button>
          </div>
        </>
      )}

      {/* =======================================================
          SCENE 4 PORTFOLIO DISCIPLINE HEADING
          ======================================================= */}
      {quoteOpacity > 0.02 && (
        <div
          style={{
            opacity: quoteOpacity,
            transform: `translateY(${(1 - quoteOpacity) * 14}px)`,
          }}
          className="absolute bottom-24 left-1/2 -translate-x-1/2 text-center px-4 w-full max-w-2xl"
        >
          <div className="inline-block rounded-2xl border border-white/10 bg-black/45 backdrop-blur-md px-6 sm:px-8 py-4 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
            <div className="font-mono-hud text-[10px] tracking-[0.34em] text-[#00D4FF] uppercase mb-1.5">
              ENGINEERING SPECTRUM
            </div>
            <p className="text-sm sm:text-lg font-semibold tracking-[0.18em] text-white/95 uppercase drop-shadow-[0_0_16px_rgba(0,212,255,0.45)]">
              Full-Stack Systems · Machine Learning · Data Analytics
            </p>
          </div>
        </div>
      )}

      {/* =======================================================
          SCENE 5 HERO HUD WIREFRAME + EDITORIAL SPLIT
          ======================================================= */}
      {heroOpacity > 0.02 && (
        <div style={{ opacity: heroOpacity }} className="absolute inset-0">
          {/* Soft Fading & Glowing SVG Callout Lines (fade smoothly when flower box expands full-page) */}
          <svg
            style={{ opacity: Math.max(0, 1 - Math.max(0, (scrollProgress - 0.75) / 0.06)) }}
            className="hidden md:block absolute inset-0 w-full h-full pointer-events-none transition-opacity"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="fadeLineLeftTop" x1="100%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="rgba(0, 212, 255, 0.45)" />
                <stop offset="45%" stopColor="rgba(255, 255, 255, 0.22)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>
              <linearGradient id="fadeLineHoriz" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="rgba(0, 212, 255, 0.45)" />
                <stop offset="55%" stopColor="rgba(255, 255, 255, 0.22)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>
              <linearGradient id="fadeLineRight" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(0, 212, 255, 0.5)" />
                <stop offset="60%" stopColor="rgba(255, 255, 255, 0.25)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>
            </defs>
            <polyline
              points="847,318 690,180 72,72"
              fill="none"
              stroke="url(#fadeLineLeftTop)"
              strokeWidth="1"
            />
            <line
              x1="847"
              y1="520"
              x2="265"
              y2="565"
              stroke="url(#fadeLineHoriz)"
              strokeWidth="1"
            />
            <line
              x1="847"
              y1="582"
              x2="72"
              y2="848"
              stroke="url(#fadeLineLeftTop)"
              strokeWidth="1"
            />
            <line
              x1="1112"
              y1="582"
              x2="1365"
              y2="848"
              stroke="url(#fadeLineRight)"
              strokeWidth="1"
            />
            <polyline
              points="1112,318 1210,235 1350,235"
              fill="none"
              stroke="url(#fadeLineRight)"
              strokeWidth="1"
            />
          </svg>

          {/* Portfolio Telemetry Micro-Annotations (Right side) */}
          <div className="hidden md:block absolute right-[6%] top-[23%] font-mono-hud text-[10px] tracking-[0.2em] text-white/75 space-y-1 text-right">
            <div className="text-[#00D4FF]">8+ DEPLOYED APPS</div>
            <div>91.34% SVM ACCURACY</div>
            <div className="text-white/45">12 MO TA MENTOR</div>
          </div>

          <div className="hidden md:block absolute right-[17%] bottom-[24%] font-mono-hud text-[10px] tracking-[0.22em] text-white/65">
            <span>B.TECH CSE &apos;28 · </span>
            <span className="text-[#00D4FF]">8.64 CGPA</span>
          </div>

          {/* Left Editorial Hero Text Block */}
          <div className="absolute left-6 sm:left-14 lg:left-20 top-1/2 -translate-y-1/2 max-w-md sm:max-w-lg pointer-events-auto rounded-3xl bg-black/35 sm:bg-black/25 backdrop-blur-sm border border-white/[0.06] p-6 sm:p-8 shadow-[0_16px_48px_rgba(0,0,0,0.45)]">
            <div className="font-mono-hud text-[10px] tracking-[0.3em] text-[#00D4FF] mb-3 uppercase">
              PORTFOLIO // 2026
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[0.98] uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]">
              {PROFILE.headline}
            </h1>

            <p className="mt-3 font-mono-hud text-xs sm:text-sm tracking-[0.26em] text-white/85 uppercase">
              {PROFILE.role}
            </p>

            <p className="mt-5 text-xs sm:text-sm leading-relaxed text-[#B5BCC9] max-w-md">
              {PROFILE.bio}
            </p>

            {/* Action CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => onOpenArchive('projects')}
                className="px-6 py-2.5 rounded-full border border-[#00D4FF]/70 bg-[#00D4FF]/15 hover:bg-[#00D4FF]/25 hover:border-[#00D4FF] shadow-[0_0_24px_rgba(0,212,255,0.25)] text-white font-mono-hud text-xs tracking-[0.2em] transition-all duration-300 cursor-pointer"
              >
                PROJECTS [08] ↗
              </button>

              <button
                onClick={() => onOpenArchive('experience')}
                className="px-4 py-2.5 rounded-full border border-white/20 bg-black/35 hover:border-white/60 hover:bg-white/[0.06] text-white/85 hover:text-white font-mono-hud text-[11px] tracking-[0.16em] transition-all duration-300 cursor-pointer"
              >
                EXPERIENCE &amp; EDU
              </button>

              <button
                onClick={() => onOpenArchive('contact')}
                className="px-4 py-2.5 rounded-full border border-white/20 bg-black/35 hover:border-white/60 hover:bg-white/[0.06] text-white/85 hover:text-white font-mono-hud text-[11px] tracking-[0.16em] transition-all duration-300 cursor-pointer"
              >
                SKILLS &amp; CONTACT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
          RIGHT-EDGE CHAPTER NAVIGATION DOTS (01..06)
          ======================================================= */}
      <nav
        aria-label="Scene navigation"
        className="hidden sm:flex fixed right-5 top-1/2 -translate-y-1/2 flex-col items-end gap-3 pointer-events-auto z-20"
      >
        {[
          { num: '01', label: 'GATE', target: 0.0 },
          { num: '02', label: 'VENUS', target: 0.23 },
          { num: '03', label: 'OCEAN', target: 0.40 },
          { num: '04', label: 'RIBBON', target: 0.56 },
          { num: '05', label: 'HERO', target: 0.76 },
          { num: '06', label: 'REACH OUT', target: 0.98 },
        ].map((item) => {
          const isActive = chapter === item.num;
          return (
            <button
              key={item.num}
              onClick={() => onJumpToProgress(item.target)}
              className="group flex items-center gap-2 cursor-pointer focus:outline-none"
              title={`Jump to ${item.num} ${item.label}`}
            >
              <span
                className={`font-mono-hud text-[9px] tracking-[0.2em] transition-all duration-300 ${
                  isActive
                    ? 'text-[#00D4FF] opacity-100'
                    : 'text-white/40 opacity-0 group-hover:opacity-100'
                }`}
              >
                {item.label}
              </span>
              <span
                className={`block transition-all duration-300 ${
                  isActive
                    ? 'w-5 h-[2px] bg-[#00D4FF] shadow-[0_0_8px_#00D4FF]'
                    : 'w-2 h-[1.5px] bg-white/30 group-hover:w-4 group-hover:bg-white/75'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* =======================================================
          SCENE 6 REACH OUT CONTACT FINALE (00:10-00:11)
          ======================================================= */}
      {contactOpacity > 0.02 && (
        <div
          style={{
            opacity: contactOpacity,
            transform: `translateY(${(1 - contactOpacity) * 18}px)`,
          }}
          className="absolute inset-0 pointer-events-none transition-transform duration-300 ease-out"
        >
          <div className="absolute right-6 sm:right-14 lg:right-20 bottom-20 sm:bottom-24 text-right pointer-events-auto space-y-3 rounded-3xl bg-black/35 backdrop-blur-sm border border-white/[0.08] p-6 sm:p-7 shadow-[0_16px_48px_rgba(0,0,0,0.45)]">
            <div className="font-mono-hud text-[10px] tracking-[0.3em] text-[#FFB36B] uppercase">
              LET&apos;S BUILD TOGETHER
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.7)]">
              REACH OUT
            </h2>
            <p className="text-xs sm:text-sm text-white/75 max-w-xs ml-auto">
              Open for Software Engineering, ML &amp; Data Analyst internships and projects.
            </p>
            <div className="pt-2 flex flex-wrap justify-end gap-2.5">
              <button
                onClick={() => onOpenArchive('contact')}
                className="px-6 py-2.5 rounded-full border border-[#FFB36B]/70 bg-[#FFB36B]/15 hover:bg-[#FFB36B]/25 hover:border-[#FFB36B] shadow-[0_0_24px_rgba(255,179,107,0.22)] text-white font-mono-hud text-xs tracking-[0.22em] transition-all duration-300 cursor-pointer uppercase"
              >
                CONTACT &amp; LINKS ↗
              </button>
              <button
                onClick={onEmailClick}
                className="px-5 py-2.5 rounded-full border border-white/25 bg-black/35 hover:border-white/70 hover:bg-white/[0.06] text-white/85 hover:text-white font-mono-hud text-xs tracking-[0.18em] transition-all duration-300 uppercase cursor-pointer"
              >
                EMAIL ME
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================================
          BOTTOM TELEMETRY BAR
          ======================================================= */}
      <footer className="absolute bottom-0 left-0 right-0 px-6 sm:px-10 pb-5 flex items-center justify-between font-mono-hud text-[10px] tracking-[0.2em] text-white/55">
        <div className="hidden sm:block">
          {PROFILE.name.toUpperCase()} · {chapter} / 06
        </div>

        <div className="mx-auto sm:mx-0 text-white/65">
          {PROFILE.coords} · {timeStr} IST
        </div>

        <div className="hidden sm:block text-right">
          {PROFILE.location}
        </div>
      </footer>
    </div>
  );
}
