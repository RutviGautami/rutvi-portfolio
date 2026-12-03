import React, { useEffect, useRef, useState } from 'react';
import ScrollCanvasEngine from './components/ScrollCanvasEngine';
import HudOverlay from './components/HudOverlay';
import ArchiveDrawer from './components/ArchiveDrawer';
import FireflyCursor from './components/FireflyCursor';
import { ambientAudio } from './utils/ambientAudio';

export default function App() {
  const scrollProgressRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });

  const [scrollProgress, setScrollProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiveSection, setArchiveSection] = useState('projects');
  const [toastMsg, setToastMsg] = useState('');

  const handleEmailClick = () => {
    const email = 'rutvigautami1@gmail.com';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    setToastMsg(`Email copied: ${email}`);
    setTimeout(() => setToastMsg(''), 3200);
    window.location.href = `mailto:${email}`;
  };

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      scrollProgressRef.current = p;
      setScrollProgress(p);
      ambientAudio.setScrollProgress(p);
    };

    const onMouseMove = (e) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      };
    };

    const startOnFirstGesture = () => {
      if (!ambientAudio.userMuted && !ambientAudio.isPlaying) {
        ambientAudio.start();
        setSoundOn(true);
      }
      window.removeEventListener('pointerdown', startOnFirstGesture);
      window.removeEventListener('wheel', startOnFirstGesture);
      window.removeEventListener('keydown', startOnFirstGesture);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointerdown', startOnFirstGesture, { passive: true });
    window.addEventListener('wheel', startOnFirstGesture, { passive: true });
    window.addEventListener('keydown', startOnFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerdown', startOnFirstGesture);
      window.removeEventListener('wheel', startOnFirstGesture);
      window.removeEventListener('keydown', startOnFirstGesture);
      ambientAudio.stop();
    };
  }, []);

  const handleToggleSound = () => {
    const playing = ambientAudio.toggle();
    setSoundOn(playing);
  };

  const handleOpenArchive = (section = 'projects') => {
    setArchiveSection(section);
    setArchiveOpen(true);
  };

  const handleJumpToProgress = (target) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: maxScroll * target, behavior: 'smooth' });
  };

  const handleJumpToHero = () => handleJumpToProgress(0.76);

  return (
    <div className="relative bg-[#000000] text-white">
      {/* Fixed 100vw x 100vh 3D/WebGL-style Scroll Choreography Canvas */}
      <ScrollCanvasEngine
        scrollProgressRef={scrollProgressRef}
        mouseRef={mouseRef}
      />

      {/* Fixed Minimalist HUD Overlay */}
      <HudOverlay
        scrollProgress={scrollProgress}
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        onOpenArchive={handleOpenArchive}
        onJumpToHero={handleJumpToHero}
        onJumpToProgress={handleJumpToProgress}
        onEmailClick={handleEmailClick}
      />

      {/* Scroll Runway driving the 6 WebGL scenes (650vh) */}
      <div className="relative z-0 h-[650vh] pointer-events-none" aria-hidden="true" />

      {/* Projects / Experience / Skills HUD Archive Modal */}
      <ArchiveDrawer
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        activeSection={archiveSection}
        setActiveSection={setArchiveSection}
        onEmailClick={handleEmailClick}
      />

      {/* Toast confirmation banner */}
      {toastMsg && (
        <div className="fixed bottom-14 left-1/2 -translate-x-1/2 z-[70] px-5 py-2.5 rounded-full border border-[#00D4FF]/60 bg-black/90 backdrop-blur-md text-xs font-mono-hud tracking-[0.16em] text-[#00D4FF] shadow-[0_0_24px_rgba(0,212,255,0.25)]">
          {toastMsg}
        </div>
      )}

      {/* Scene-Adaptive Cursor (Firefly -> Stone -> Water Drop -> Animated -> Sun Orb) */}
      <FireflyCursor scrollProgress={scrollProgress} archiveOpen={archiveOpen} />
    </div>
  );
}
