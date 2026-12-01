import React, { useEffect, useRef } from 'react';

export default function FireflyCursor({ scrollProgress = 0, archiveOpen = false }) {
  const canvasRef = useRef(null);
  const progressRef = useRef(scrollProgress);
  const archiveRef = useRef(archiveOpen);

  useEffect(() => {
    progressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    archiveRef.current = archiveOpen;
  }, [archiveOpen]);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const target = { x: width * 0.5, y: height * 0.5, active: false };
    const pos = { x: width * 0.5, y: height * 0.5 };
    const trail = [];
    const ripples = [];

    const onMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
      target.active = true;
    };
    const onLeave = () => {
      target.active = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let animId;
    const render = (timeMs) => {
      const t = timeMs * 0.001;
      const p = progressRef.current;
      const isDrawer = archiveRef.current;

      // Determine active cursor mode by scene
      const mode = isDrawer
        ? 'normal'
        : p < 0.16
        ? 'firefly'
        : p < 0.34
        ? 'stone'
        : p < 0.64
        ? 'water'
        : p < 0.86
        ? 'normal'
        : 'sun';

      // Calculate black hole proximity & gravitational drag before updating position
      let holePull = 0;
      let followLerp = 0.22;

      if (mode === 'stone') {
        const zoomScale = 0.65 + Math.max(0, Math.min(1, (p - 0.12) / 0.24)) * 1.15;
        const outerR = Math.min(width, height) * 0.38 * zoomScale;
        const holeR = outerR * 0.42;
        const cx = width * 0.5;
        const cy = height * 0.5;
        const dx = cx - pos.x;
        const dy = cy - pos.y;
        const dist = Math.hypot(dx, dy);

        if (dist < outerR * 1.15) {
          holePull = Math.max(0, Math.min(1, 1 - dist / (outerR * 1.15)));
          // Stone moves noticeably slower inside/near the black hole
          followLerp = dist < holeR * 1.05 ? 0.028 : 0.22 - holePull * 0.16;
          // Gentle slow gravitational drift inward toward the black hole center
          pos.x += dx * (0.018 * holePull);
          pos.y += dy * (0.018 * holePull);
        }
      }

      const prevX = pos.x;
      const prevY = pos.y;
      pos.x += (target.x - pos.x) * followLerp;
      pos.y += (target.y - pos.y) * followLerp;

      const vx = pos.x - prevX;
      const vy = pos.y - prevY;
      const speed = Math.hypot(vx, vy);

      const drawX = pos.x;
      const drawY = pos.y;

      // Spawn mode-specific trail particles
      if (target.active && speed > 0.9) {
        if (mode === 'firefly') {
          trail.push({
            x: drawX + (Math.random() - 0.5) * 4,
            y: drawY + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 0.4,
            vy: -0.25 - Math.random() * 0.4,
            life: 1,
            r: 1 + Math.random() * 1.6,
            color: '210, 255, 130',
          });
        } else if (mode === 'water' && Math.random() > 0.55) {
          ripples.push({
            x: drawX,
            y: drawY,
            r: 4,
            life: 1,
          });
          if (ripples.length > 10) ripples.shift();
        } else if (mode === 'sun') {
          trail.push({
            x: drawX + (Math.random() - 0.5) * 5,
            y: drawY + (Math.random() - 0.5) * 5,
            vx: -0.35 + (Math.random() - 0.5) * 0.3,
            vy: 0.2 + (Math.random() - 0.5) * 0.3,
            life: 1,
            r: 1.2 + Math.random() * 1.8,
            color: '255, 210, 130',
          });
        }
        if (trail.length > 18) trail.shift();
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      if (target.active) {
        // Draw trails
        for (let i = trail.length - 1; i >= 0; i--) {
          const tp = trail[i];
          tp.x += tp.vx;
          tp.y += tp.vy;
          tp.life -= 0.045;
          if (tp.life <= 0) {
            trail.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(tp.x, tp.y, tp.r * tp.life, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${tp.color}, ${tp.life * 0.55})`;
          ctx.fill();
        }

        // Draw water ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.r += 0.85;
          rp.life -= 0.035;
          if (rp.life <= 0) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 212, 255, ${rp.life * 0.45})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }

        // =========================================================
        // MODE 1: FIREFLY (Scene 1 Gate)
        // =========================================================
        if (mode === 'firefly') {
          const fx = drawX + Math.sin(t * 3.1) * 1.6;
          const fy = drawY + Math.cos(t * 2.6) * 1.8;
          const pulse = 0.72 + 0.28 * Math.sin(t * 4.2);
          const angle = speed > 0.5 ? Math.atan2(vy, vx) : -Math.PI * 0.25;

          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(angle);

          const aura = ctx.createRadialGradient(0, 0, 1, 0, 0, 22 * pulse);
          aura.addColorStop(0, `rgba(255, 253, 215, ${0.85 * pulse})`);
          aura.addColorStop(0.28, `rgba(205, 255, 110, ${0.42 * pulse})`);
          aura.addColorStop(0.65, `rgba(95, 235, 175, ${0.14 * pulse})`);
          aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(0, 0, 22 * pulse, 0, Math.PI * 2);
          ctx.fill();

          const flap = Math.sin(t * 32) * 0.45;
          ctx.fillStyle = 'rgba(235, 252, 255, 0.42)';
          ctx.save();
          ctx.rotate(-0.65 + flap);
          ctx.beginPath();
          ctx.ellipse(-1, -4.5, 2.2, 4.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.rotate(0.65 - flap);
          ctx.beginPath();
          ctx.ellipse(-1, 4.5, 2.2, 4.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.beginPath();
          ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFEE6';
          ctx.fill();
          ctx.restore();
        }

        // =========================================================
        // MODE 2: STONE FRAGMENT + SLOW BLACK HOLE GRAVITY (Scene 2)
        // =========================================================
        else if (mode === 'stone') {
          const rot = t * (0.65 + holePull * 1.6);
          const scale = Math.max(0.75, 1.35 - holePull * 0.35);

          // Gravitational tether glow pulling stone toward black hole center
          if (holePull > 0.08) {
            const cx = width * 0.5;
            const cy = height * 0.5;
            const tether = ctx.createLinearGradient(drawX, drawY, cx, cy);
            tether.addColorStop(0, `rgba(255, 210, 110, ${holePull * 0.45})`);
            tether.addColorStop(0.5, `rgba(255, 140, 40, ${holePull * 0.20})`);
            tether.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.beginPath();
            ctx.moveTo(drawX, drawY);
            ctx.lineTo(cx, cy);
            ctx.strokeStyle = tether;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }

          ctx.save();
          ctx.translate(drawX, drawY);
          ctx.rotate(rot);
          ctx.scale(scale, scale);

          // Larger jagged floating stone polygon
          ctx.beginPath();
          ctx.moveTo(-10, -7);
          ctx.lineTo(3, -12);
          ctx.lineTo(13, -4);
          ctx.lineTo(9, 10);
          ctx.lineTo(-5, 11);
          ctx.lineTo(-13, 3);
          ctx.closePath();

          const stoneGrad = ctx.createLinearGradient(-8, -8, 8, 8);
          stoneGrad.addColorStop(0, '#4b4e54');
          stoneGrad.addColorStop(0.6, '#23262b');
          stoneGrad.addColorStop(1, '#111316');
          ctx.fillStyle = stoneGrad;
          ctx.fill();

          // Warm flame rim on the stone as it nears the black hole
          ctx.strokeStyle = holePull > 0.15
            ? `rgba(255, 215, 120, ${0.45 + holePull * 0.55})`
            : 'rgba(180, 195, 215, 0.45)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        }

        // =========================================================
        // MODE 3: WATER DROP (Scene 3 & 4 Ocean & Ribbons)
        // =========================================================
        else if (mode === 'water') {
          const angle = speed > 0.6 ? Math.atan2(vy, vx) + Math.PI * 0.5 : 0;

          ctx.save();
          ctx.translate(drawX, drawY);
          ctx.rotate(angle * 0.35);

          // Soft cyan water glow
          const waterGlow = ctx.createRadialGradient(0, 2, 1, 0, 2, 18);
          waterGlow.addColorStop(0, 'rgba(180, 248, 255, 0.55)');
          waterGlow.addColorStop(0.5, 'rgba(0, 185, 255, 0.22)');
          waterGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = waterGlow;
          ctx.beginPath();
          ctx.arc(0, 2, 18, 0, Math.PI * 2);
          ctx.fill();

          // Teardrop water shape
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.bezierCurveTo(6, -2, 7, 5, 0, 9);
          ctx.bezierCurveTo(-7, 5, -6, -2, 0, -10);
          ctx.closePath();

          const dropGrad = ctx.createRadialGradient(-2, 1, 1, 0, 2, 10);
          dropGrad.addColorStop(0, 'rgba(240, 253, 255, 0.92)');
          dropGrad.addColorStop(0.45, 'rgba(0, 212, 255, 0.72)');
          dropGrad.addColorStop(1, 'rgba(0, 102, 255, 0.55)');
          ctx.fillStyle = dropGrad;
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
          ctx.lineWidth = 0.9;
          ctx.stroke();

          // Specular highlight inside water drop
          ctx.beginPath();
          ctx.ellipse(-2, 1, 1.3, 2.4, -0.3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.fill();
          ctx.restore();
        }

        // =========================================================
        // MODE 4: NORMAL ANIMATED CURSOR (Scene 5 Flower & Archive)
        // =========================================================
        else if (mode === 'normal') {
          const ringR = 12 + Math.sin(t * 3.0) * 1.5;

          ctx.beginPath();
          ctx.arc(drawX, drawY, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(drawX, drawY, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#00D4FF';
          ctx.fill();
        }

        // =========================================================
        // MODE 5: GOLDEN SUN-SPARK ORB (Scene 6 Golden Light Finale)
        // =========================================================
        else if (mode === 'sun') {
          const pulse = 0.85 + 0.15 * Math.sin(t * 3.2);
          const sunOrb = ctx.createRadialGradient(drawX, drawY, 1, drawX, drawY, 20 * pulse);
          sunOrb.addColorStop(0, '#FFFDF5');
          sunOrb.addColorStop(0.28, 'rgba(255, 224, 150, 0.75)');
          sunOrb.addColorStop(0.65, 'rgba(255, 165, 75, 0.25)');
          sunOrb.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = sunOrb;
          ctx.beginPath();
          ctx.arc(drawX, drawY, 20 * pulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(drawX, drawY, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = '#FFF9E6';
          ctx.fill();
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[60] pointer-events-none select-none"
      aria-hidden="true"
    />
  );
}
